import "server-only";
import { getSolanaMovers } from "@/lib/coingecko/onchain";

/** Pump & Dump: tokens with unusual price moves in the last 5 minutes to 1 hour, with volume context. */

export type Mover = {
  address: string;
  symbol: string;
  name: string;
  image: string | null;
  priceUsd: number | null;
  m5: number | null;
  h1: number | null;
  h6: number | null;
  volumeH1: number | null;
  /** Last hour's volume compared with an average hour of the day (1 = normal). */
  volumeSpike: number | null;
  buysH1: number;
  sellsH1: number;
  liquidityUsd: number | null;
  ageHours: number | null;
};

const STABLES = new Set(["USDC", "USDT", "PYUSD", "USDS", "USDE", "USDG", "FDUSD", "DAI", "USD1", "EURC"]);
const num = (v: unknown): number | null => {
  const n = typeof v === "string" ? Number(v) : typeof v === "number" ? v : NaN;
  return Number.isFinite(n) ? n : null;
};

export function volumeSpike(h1: number | null, h24: number | null): number | null {
  if (h1 === null || h24 === null || h24 <= 0) return null;
  return h1 / (h24 / 24);
}

export async function getMovers(direction: "up" | "down", limit = 20): Promise<Mover[]> {
  const pages = await Promise.all([1, 2].map((p) => getSolanaMovers(direction, p)));
  const data = pages.flatMap((p) => p?.data ?? []);
  const included = pages.flatMap((p) => p?.included ?? []);
  const seen = new Set<string>();
  const out: Mover[] = [];
  for (const pool of data) {
    const a = pool.attributes;
    const baseId = pool.relationships?.base_token?.data?.id;
    const tok = included.find((x) => x.type === "token" && x.id === baseId);
    if (!tok || tok.type !== "token") continue;
    if (STABLES.has((tok.attributes.symbol ?? "").toUpperCase()) || seen.has(tok.attributes.address)) continue;
    const h1 = num(a.price_change_percentage?.h1);
    if (h1 === null || (direction === "up" ? h1 <= 0 : h1 >= 0)) continue;
    seen.add(tok.attributes.address);
    const created = a.pool_created_at ? Date.parse(a.pool_created_at) : NaN;
    out.push({
      address: tok.attributes.address,
      symbol: tok.attributes.symbol,
      name: tok.attributes.name,
      image: tok.attributes.image_url && tok.attributes.image_url !== "missing.png" ? tok.attributes.image_url : null,
      priceUsd: num(a.base_token_price_usd),
      m5: num(a.price_change_percentage?.m5),
      h1,
      h6: num(a.price_change_percentage?.h6),
      volumeH1: num(a.volume_usd?.h1),
      volumeSpike: volumeSpike(num(a.volume_usd?.h1), num(a.volume_usd?.h24)),
      buysH1: a.transactions?.h1?.buys ?? 0,
      sellsH1: a.transactions?.h1?.sells ?? 0,
      liquidityUsd: num(a.reserve_in_usd),
      ageHours: Number.isFinite(created) ? (Date.now() - created) / 3_600_000 : null,
    });
    if (out.length >= limit) break;
  }
  return out;
}
