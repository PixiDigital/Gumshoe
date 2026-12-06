import "server-only";
import { getDerivatives, getRwaMarkets, getSolanaMegafilter, type ExploreSort } from "./coingecko/onchain";
import type { PoolResource } from "./coingecko/types";

export type ExploreTab = "traded" | "top" | "stocks" | "etfs" | "perps";

export const EXPLORE_TABS: Array<{ id: ExploreTab; label: string }> = [
  { id: "traded", label: "Top traded" },
  { id: "top", label: "Top tokens" },
  { id: "stocks", label: "Stocks" },
  { id: "etfs", label: "ETFs" },
  { id: "perps", label: "Perps" },
];

export interface ExploreRow {
  key: string;
  /** Where the row links to (token report, asset page or perps page). */
  href: string | null;
  name: string;
  symbol: string;
  imageUrl: string | null;
  priceUsd: number | null;
  change24hPct: number | null;
  volume24hUsd: number | null;
  sub: string;
  /** The pool the price comes from, for live swap prices (Solana tokens only). */
  live?: { pool: string; baseMint: string; quoteMint: string; quoteUsd: number; refUsd: number } | null;
}

const num = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const fmtCompact = (n: number | null) =>
  n === null ? "–" : `$${Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n)}`;

const MAX_ROWS = 100;

async function solanaRows(sort: ExploreSort): Promise<ExploreRow[] | null> {
  // 20 pools per page; several pools can belong to one token, so read 8 pages for ~100 tokens.
  const pages = await Promise.all([1, 2, 3, 4, 5, 6, 7, 8].map((p) => getSolanaMegafilter(sort, p)));
  if (!pages[0]) return null;
  const res = {
    data: pages.flatMap((p) => p?.data ?? []),
    included: pages.flatMap((p) => p?.included ?? []),
  };
  const seen = new Set<string>();
  const rows: ExploreRow[] = [];
  for (const pool of res.data) {
    const baseId = pool.relationships?.base_token?.data?.id;
    const tok = res.included?.find((x) => x.type === "token" && x.id === baseId);
    if (!tok || tok.type !== "token" || seen.has(tok.attributes.address)) continue;
    seen.add(tok.attributes.address);
    rows.push({
      key: tok.attributes.address,
      href: `/t/${tok.attributes.address}`,
      name: tok.attributes.name,
      symbol: tok.attributes.symbol,
      imageUrl: tok.attributes.image_url && tok.attributes.image_url !== "missing.png" ? tok.attributes.image_url : null,
      priceUsd: num(pool.attributes.base_token_price_usd),
      change24hPct: num(pool.attributes.price_change_percentage?.h24),
      volume24hUsd: num(pool.attributes.volume_usd?.h24),
      sub: `Vol ${fmtCompact(num(pool.attributes.volume_usd?.h24))} · Liq ${fmtCompact(num(pool.attributes.reserve_in_usd))}`,
      live: liveRef(pool, tok.attributes.address),
    });
    if (rows.length >= MAX_ROWS) break;
  }
  return rows;
}

function liveRef(pool: PoolResource, baseMint: string): ExploreRow["live"] {
  const quoteMint = pool.relationships?.quote_token?.data?.id?.replace(/^solana_/, "");
  const quoteUsd = num(pool.attributes.quote_token_price_usd);
  const refUsd = num(pool.attributes.base_token_price_usd);
  return quoteMint && quoteUsd && refUsd ? { pool: pool.attributes.address, baseMint, quoteMint, quoteUsd, refUsd } : null;
}

async function rwaRows(type: "stock" | "etf"): Promise<ExploreRow[] | null> {
  const res = await getRwaMarkets(type);
  if (!res) return null;
  return res.map((r) => ({
    key: r.id,
    href: `/asset/${encodeURIComponent(r.id)}`,
    name: r.name,
    symbol: r.symbol.toUpperCase(),
    imageUrl: r.image ?? null,
    priceUsd: num(r.tokenized_market_data?.current_price),
    change24hPct: num(r.tokenized_market_data?.price_change_percentage_24h),
    volume24hUsd: num(r.tokenized_market_data?.total_volume),
    sub: `Tokenized ${type === "etf" ? "ETF" : "stock"} · Mcap ${fmtCompact(num(r.tokenized_market_data?.market_cap))}`,
  }));
}

/** Most traded perpetual markets, grouped by underlying asset. */
async function perpRows(): Promise<ExploreRow[] | null> {
  const all = await getDerivatives();
  if (!all) return null;
  const groups = new Map<string, { vol: number; top: number; oi: number; markets: number; price: number | null; change: number | null }>();
  for (const t of all) {
    if (t.contract_type !== "perpetual" || !t.index_id) continue;
    const key = t.index_id.toUpperCase();
    const g = groups.get(key) ?? { vol: 0, top: -1, oi: 0, markets: 0, price: null, change: null };
    const vol = num(t.volume_24h) ?? 0;
    // Price and 24h change come from the market with the most volume.
    if (vol > g.top) {
      g.top = vol;
      g.price = num(t.price) ?? num(t.index);
      g.change = num(t.price_percentage_change_24h);
    }
    g.vol += vol;
    g.oi += num(t.open_interest) ?? 0;
    g.markets += 1;
    groups.set(key, g);
  }
  return [...groups.entries()]
    .sort((a, b) => b[1].vol - a[1].vol)
    .slice(0, MAX_ROWS)
    .map(([sym, g]) => ({
      key: sym,
      href: `/perps/${encodeURIComponent(sym)}`,
      name: `${sym} perpetual`,
      symbol: sym,
      imageUrl: null,
      priceUsd: g.price,
      change24hPct: g.change,
      volume24hUsd: g.vol,
      sub: `${g.markets} market${g.markets === 1 ? "" : "s"} · Vol ${fmtCompact(g.vol)} · OI ${fmtCompact(g.oi)}`,
    }));
}

/** Returns null when the data could not be loaded (for example on a plan without access). */
export function getExploreRows(tab: ExploreTab): Promise<ExploreRow[] | null> {
  switch (tab) {
    case "traded":
      return solanaRows("h24_volume_usd_desc");
    case "top":
      return solanaRows("fdv_usd_desc");
    case "stocks":
      return rwaRows("stock");
    case "etfs":
      return rwaRows("etf");
    case "perps":
      return perpRows();
  }
}
