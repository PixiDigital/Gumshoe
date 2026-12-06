import "server-only";
import { getPoolOhlcv, getSolanaMegafilter } from "@/lib/coingecko/onchain";
import { bucketCandles, weekBucket } from "@/lib/timeframes";
import { ANALYSIS_TFS, overview, readTimeframe, type AnalysisTf, type Overview, type TfReading } from "./analyze";
import type { OHLCV } from "./indicators";

/**
 * Fetching and caching for the analysis features. Each pool needs 4 OHLCV calls
 * (15m, 1H, 4H and 1D; 1W is built from the daily candles). Results are cached for 10 minutes.
 */

const TTL_MS = 10 * 60_000;

type Cached<T> = { at: number; value: Promise<T> };
const g = globalThis as typeof globalThis & { __gumshoeTa?: Map<string, Cached<unknown>> };
g.__gumshoeTa ??= new Map();
const cache = g.__gumshoeTa;

function cached<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const hit = cache.get(key) as Cached<T> | undefined;
  if (hit && Date.now() - hit.at < TTL_MS) return hit.value;
  const value = fn().catch((err) => {
    cache.delete(key);
    throw err;
  });
  if (cache.size > 500) cache.clear();
  cache.set(key, { at: Date.now(), value });
  return value;
}

/** Runs async work over items with limited concurrency, to stay inside the API rate limit. */
async function mapLimit<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out = new Array<R>(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i]);
      }
    }),
  );
  return out;
}

async function ohlcv(pool: string, unit: "minute" | "hour" | "day", aggregate: number, limit: number): Promise<OHLCV[]> {
  const res = await getPoolOhlcv(pool, unit, aggregate, limit);
  const rows = (res?.data.attributes.ohlcv_list ?? [])
    .map(([time, open, high, low, close, volume]) => ({ time, open, high, low, close, volume }))
    .filter((c) => [c.open, c.high, c.low, c.close].every(Number.isFinite))
    .sort((a, b) => a.time - b.time);
  return rows.filter((c, i) => i === 0 || c.time !== rows[i - 1].time);
}

export type Series = Record<AnalysisTf, OHLCV[]>;

export function poolSeries(pool: string): Promise<Series> {
  return cached(`series:${pool}`, async () => {
    const [m15, h1, h4, d1] = await Promise.all([
      ohlcv(pool, "minute", 15, 200),
      ohlcv(pool, "hour", 1, 200),
      ohlcv(pool, "hour", 4, 200),
      ohlcv(pool, "day", 1, 400),
    ]);
    return { "15m": m15, "1H": h1, "4H": h4, "1D": d1, "1W": bucketCandles(d1, weekBucket) };
  });
}

export type PoolAnalysis = { readings: TfReading[]; overview: Overview; computedAt: string };

export function analyzePool(pool: string): Promise<PoolAnalysis> {
  return cached(`analysis:${pool}`, async () => {
    const s = await poolSeries(pool);
    const readings = ANALYSIS_TFS.map((tf) => readTimeframe(tf, s[tf]));
    return { readings, overview: overview(readings, { h4: s["4H"], d1: s["1D"] }), computedAt: new Date().toISOString() };
  });
}

/* ---------------- Trend Scanner ---------------- */

const STABLES = new Set(["USDC", "USDT", "PYUSD", "USDS", "USDE", "USDG", "FDUSD", "DAI", "USD1", "EURC", "USDH", "UXD"]);
export const SCANNER_SIZE = 40;

export type ScannerToken = {
  address: string;
  pool: string;
  symbol: string;
  name: string;
  image: string | null;
  priceUsd: number | null;
  change24h: number | null;
  volume24h: number | null;
  fdvUsd: number | null;
  liquidityUsd: number | null;
};

const num = (v: unknown): number | null => {
  const n = typeof v === "string" ? Number(v) : typeof v === "number" ? v : NaN;
  return Number.isFinite(n) ? n : null;
};

/** The most traded Solana tokens (one row per token, its most active pool), stablecoins left out. */
export function scannerUniverse(): Promise<ScannerToken[]> {
  return cached("scanner:universe", async () => {
    const pages = await Promise.all([1, 2, 3, 4].map((p) => getSolanaMegafilter("h24_volume_usd_desc", p)));
    const data = pages.flatMap((p) => p?.data ?? []);
    const included = pages.flatMap((p) => p?.included ?? []);
    const seen = new Set<string>();
    const out: ScannerToken[] = [];
    for (const pool of data) {
      const baseId = pool.relationships?.base_token?.data?.id;
      const tok = included.find((x) => x.type === "token" && x.id === baseId);
      if (!tok || tok.type !== "token") continue;
      const sym = (tok.attributes.symbol ?? "").toUpperCase();
      if (STABLES.has(sym) || seen.has(tok.attributes.address)) continue;
      seen.add(tok.attributes.address);
      out.push({
        address: tok.attributes.address,
        pool: pool.attributes.address,
        symbol: tok.attributes.symbol,
        name: tok.attributes.name,
        image: tok.attributes.image_url && tok.attributes.image_url !== "missing.png" ? tok.attributes.image_url : null,
        priceUsd: num(pool.attributes.base_token_price_usd),
        change24h: num(pool.attributes.price_change_percentage?.h24),
        volume24h: num(pool.attributes.volume_usd?.h24),
        fdvUsd: num(pool.attributes.fdv_usd),
        liquidityUsd: num(pool.attributes.reserve_in_usd),
      });
      if (out.length >= SCANNER_SIZE) break;
    }
    return out;
  });
}

export type ScannerRow = ScannerToken & { scores: Partial<Record<AnalysisTf, number | null>> };

/** Scores for the first `count` tokens of the scanner. Free previews ask for a few, the paid plan for all. */
export async function scannerRows(count: number): Promise<{ rows: ScannerRow[]; total: number; computedAt: string }> {
  const universe = await scannerUniverse();
  const slice = universe.slice(0, count);
  const rows = await mapLimit(slice, 6, async (t) => {
    try {
      const a = await analyzePool(t.pool);
      const scores: ScannerRow["scores"] = {};
      for (const r of a.readings) scores[r.tf] = r.enough ? r.score : null;
      return { ...t, scores };
    } catch {
      return { ...t, scores: {} };
    }
  });
  return { rows, total: universe.length, computedAt: new Date().toISOString() };
}
