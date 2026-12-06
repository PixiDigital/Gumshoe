import "server-only";
import { getPool, getPoolTrades, getTerminalPools, getTrendingPools, searchSolanaPools, type TerminalSort, type TrendingDuration } from "@/lib/coingecko/onchain";
import type { Included, PoolResource, TxCounts } from "@/lib/coingecko/types";

/** Gumshoe Terminal: every Solana pair, from CoinGecko onchain data. */

export type TerminalTab = "trending" | "volume" | "new" | "gainers" | "losers" | "txns";

export const TERMINAL_TABS: { id: TerminalTab; label: string }[] = [
  { id: "trending", label: "Trending" },
  { id: "volume", label: "Top volume" },
  { id: "new", label: "New pairs" },
  { id: "gainers", label: "Gainers" },
  { id: "losers", label: "Losers" },
  { id: "txns", label: "Most trades" },
];

export const DURATIONS: TrendingDuration[] = ["5m", "1h", "6h", "24h"];
export const MAX_PAGE = 10;

const SORT: Record<Exclude<TerminalTab, "trending">, TerminalSort> = {
  volume: "h24_volume_usd_desc",
  new: "pool_created_at_desc",
  gainers: "h24_price_change_percentage_desc",
  losers: "h24_price_change_percentage_asc",
  txns: "h24_tx_count_desc",
};

export type TokenRef = { address: string; symbol: string; name: string; image: string | null };

export type PairRow = {
  pool: string;
  name: string;
  base: TokenRef | null;
  quote: TokenRef | null;
  dex: string | null;
  priceUsd: number | null;
  /** USD price of the quote token (SOL, USDC, ...). */
  quotePriceUsd: number | null;
  change: { m5: number | null; h1: number | null; h6: number | null; h24: number | null };
  volume24h: number | null;
  liquidityUsd: number | null;
  fdvUsd: number | null;
  marketCapUsd: number | null;
  txns24h: number;
  createdAt: string | null;
};

export type PairDetail = PairRow & {
  volume: { m5: number | null; h1: number | null; h6: number | null; h24: number | null };
  txns: Record<"m5" | "h1" | "h6" | "h24", { buys: number; sells: number; buyers: number | null; sellers: number | null }>;
};

const num = (v: unknown): number | null => {
  const n = typeof v === "string" ? Number(v) : typeof v === "number" ? v : NaN;
  return Number.isFinite(n) ? n : null;
};

function tokenRef(included: Included[] | undefined, id: string | undefined): TokenRef | null {
  const t = included?.find((x) => x.type === "token" && x.id === id);
  if (!t || t.type !== "token") return null;
  const img = t.attributes.image_url;
  return { address: t.attributes.address, symbol: t.attributes.symbol, name: t.attributes.name, image: img && img !== "missing.png" ? img : null };
}

function txTotal(t: TxCounts | undefined): number {
  return (t?.buys ?? 0) + (t?.sells ?? 0);
}

export function toRow(p: PoolResource, included: Included[] | undefined): PairRow {
  const a = p.attributes;
  const dex = included?.find((x) => x.type === "dex" && x.id === p.relationships?.dex?.data?.id);
  return {
    pool: a.address,
    name: a.name,
    base: tokenRef(included, p.relationships?.base_token?.data?.id),
    quote: tokenRef(included, p.relationships?.quote_token?.data?.id),
    dex: dex && dex.type === "dex" ? dex.attributes.name : null,
    priceUsd: num(a.base_token_price_usd),
    quotePriceUsd: num(a.quote_token_price_usd),
    change: {
      m5: num(a.price_change_percentage?.m5),
      h1: num(a.price_change_percentage?.h1),
      h6: num(a.price_change_percentage?.h6),
      h24: num(a.price_change_percentage?.h24),
    },
    volume24h: num(a.volume_usd?.h24),
    liquidityUsd: num(a.reserve_in_usd),
    fdvUsd: num(a.fdv_usd),
    marketCapUsd: num(a.market_cap_usd),
    txns24h: txTotal(a.transactions?.h24),
    createdAt: a.pool_created_at ?? null,
  };
}

/** One row per pool, even if the API repeats a pool. */
function uniquePools(rows: PairRow[]): PairRow[] {
  const seen = new Set<string>();
  return rows.filter((r) => (seen.has(r.pool) ? false : (seen.add(r.pool), true)));
}

export async function listPairs(tab: TerminalTab, page: number, duration: TrendingDuration): Promise<PairRow[] | null> {
  const p = Math.min(Math.max(1, page), MAX_PAGE);
  const res = tab === "trending" ? await getTrendingPools(duration, p) : await getTerminalPools(SORT[tab], p);
  if (!res) return null;
  return uniquePools(res.data.map((pool) => toRow(pool, res.included)));
}

export async function searchPairs(q: string): Promise<PairRow[] | null> {
  const query = q.trim().slice(0, 64);
  if (!query) return [];
  const res = await searchSolanaPools(query);
  if (!res) return null;
  return uniquePools(res.data.map((pool) => toRow(pool, res.included)));
}

export async function getPair(address: string): Promise<PairDetail | null> {
  const res = await getPool(address);
  if (!res?.data) return null;
  const row = toRow(res.data, res.included);
  const a = res.data.attributes;
  const tx = (k: "m5" | "h1" | "h6" | "h24") => {
    const t = a.transactions?.[k];
    return { buys: t?.buys ?? 0, sells: t?.sells ?? 0, buyers: t?.buyers ?? null, sellers: t?.sellers ?? null };
  };
  return {
    ...row,
    volume: { m5: num(a.volume_usd?.m5), h1: num(a.volume_usd?.h1), h6: num(a.volume_usd?.h6), h24: num(a.volume_usd?.h24) },
    txns: { m5: tx("m5"), h1: tx("h1"), h6: tx("h6"), h24: tx("h24") },
  };
}

export type Trade = { id: string; tx: string; wallet: string; time: string; kind: "buy" | "sell"; usd: number | null; amount: number | null; priceUsd: number | null };

export async function listTrades(pool: string, limit = 60): Promise<Trade[] | null> {
  const res = await getPoolTrades(pool);
  if (!res) return null;
  return res.data.slice(0, limit).map((t) => {
    const a = t.attributes;
    const buy = a.kind === "buy";
    return {
      id: t.id,
      tx: a.tx_hash,
      wallet: a.tx_from_address,
      time: a.block_timestamp,
      kind: buy ? "buy" : "sell",
      usd: num(a.volume_in_usd),
      // For a buy the base token is received ("to"); for a sell it is given ("from").
      amount: num(buy ? a.to_token_amount : a.from_token_amount),
      priceUsd: num(buy ? a.price_to_in_usd : a.price_from_in_usd),
    };
  });
}

/** Trades plus the server time they were loaded at (used as the starting clock in the browser). */
export async function loadTrades(pool: string): Promise<{ trades: Trade[] | null; at: number }> {
  const trades = await listTrades(pool, 60).catch(() => null);
  return { trades, at: Date.now() };
}
