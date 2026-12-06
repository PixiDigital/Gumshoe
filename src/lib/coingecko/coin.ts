import "server-only";
import { cgGetOptional } from "./http";

/** One cryptocurrency (any chain): details, market data and price history. */

type Usd = { usd?: number | null };

type CoinResponse = {
  id: string;
  symbol: string;
  name: string;
  market_cap_rank?: number | null;
  categories?: string[];
  description?: { en?: string };
  image?: { large?: string; small?: string };
  genesis_date?: string | null;
  links?: { homepage?: string[]; whitepaper?: string; twitter_screen_name?: string; blockchain_site?: string[] };
  market_data?: {
    current_price?: Usd;
    market_cap?: Usd;
    fully_diluted_valuation?: Usd;
    total_volume?: Usd;
    high_24h?: Usd;
    low_24h?: Usd;
    price_change_percentage_24h?: number | null;
    price_change_percentage_7d?: number | null;
    price_change_percentage_30d?: number | null;
    price_change_percentage_1y?: number | null;
    circulating_supply?: number | null;
    total_supply?: number | null;
    max_supply?: number | null;
    ath?: Usd;
    ath_change_percentage?: Usd;
    ath_date?: { usd?: string };
    atl?: Usd;
    atl_change_percentage?: Usd;
    atl_date?: { usd?: string };
    last_updated?: string;
  };
};

export type CoinDetail = {
  id: string;
  name: string;
  symbol: string;
  rank: number | null;
  image: string | null;
  categories: string[];
  /** Plain text, links and tags removed. */
  about: string;
  homepage: string | null;
  whitepaper: string | null;
  twitter: string | null;
  explorer: string | null;
  price: number | null;
  change24h: number | null;
  change7d: number | null;
  change30d: number | null;
  change1y: number | null;
  high24h: number | null;
  low24h: number | null;
  marketCap: number | null;
  fdv: number | null;
  volume24h: number | null;
  circulating: number | null;
  totalSupply: number | null;
  maxSupply: number | null;
  ath: number | null;
  athChange: number | null;
  athDate: string | null;
  atl: number | null;
  atlChange: number | null;
  atlDate: string | null;
  updatedAt: string | null;
};

export const COIN_ID = /^[a-z0-9._-]{1,100}$/i;

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

function plain(html: string | undefined): string {
  return (html ?? "")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\r/g, "")
    .trim();
}

const safeUrl = (u: string | undefined | null) => (u && /^https?:\/\//.test(u) ? u : null);

export async function getCoin(id: string): Promise<CoinDetail | null> {
  if (!COIN_ID.test(id)) return null;
  const c = await cgGetOptional<CoinResponse>(
    `/coins/${encodeURIComponent(id)}`,
    { localization: false, tickers: false, market_data: true, community_data: false, developer_data: false, sparkline: false },
    30,
  );
  if (!c?.id) return null;
  const m = c.market_data ?? {};
  return {
    id: c.id,
    name: c.name,
    symbol: c.symbol.toUpperCase(),
    rank: num(c.market_cap_rank),
    image: c.image?.large ?? c.image?.small ?? null,
    categories: (c.categories ?? []).filter(Boolean).slice(0, 6),
    about: plain(c.description?.en),
    homepage: safeUrl(c.links?.homepage?.find(Boolean)),
    whitepaper: safeUrl(c.links?.whitepaper),
    twitter: c.links?.twitter_screen_name ? `https://x.com/${encodeURIComponent(c.links.twitter_screen_name)}` : null,
    explorer: safeUrl(c.links?.blockchain_site?.find(Boolean)),
    price: num(m.current_price?.usd),
    change24h: num(m.price_change_percentage_24h),
    change7d: num(m.price_change_percentage_7d),
    change30d: num(m.price_change_percentage_30d),
    change1y: num(m.price_change_percentage_1y),
    high24h: num(m.high_24h?.usd),
    low24h: num(m.low_24h?.usd),
    marketCap: num(m.market_cap?.usd),
    fdv: num(m.fully_diluted_valuation?.usd),
    volume24h: num(m.total_volume?.usd),
    circulating: num(m.circulating_supply),
    totalSupply: num(m.total_supply),
    maxSupply: num(m.max_supply),
    ath: num(m.ath?.usd),
    athChange: num(m.ath_change_percentage?.usd),
    athDate: m.ath_date?.usd ?? null,
    atl: num(m.atl?.usd),
    atlChange: num(m.atl_change_percentage?.usd),
    atlDate: m.atl_date?.usd ?? null,
    updatedAt: m.last_updated ?? null,
  };
}

/** Live price and 24h change for one coin (cheap; used every few seconds by the coin page). */
export async function getCoinPrice(id: string): Promise<{ price: number | null; change24h: number | null } | null> {
  if (!COIN_ID.test(id)) return null;
  const r = await cgGetOptional<Record<string, { usd?: number; usd_24h_change?: number }>>(
    `/simple/price`,
    { ids: id, vs_currencies: "usd", include_24hr_change: true, precision: "full" },
    10,
  );
  const p = r?.[id];
  return p ? { price: num(p.usd), change24h: num(p.usd_24h_change) } : null;
}

/** Price points ([ms, usd]) for the last `days` days. */
export function getCoinChart(id: string, days: number) {
  return cgGetOptional<{ prices?: [number, number][] }>(`/coins/${encodeURIComponent(id)}/market_chart`, { vs_currency: "usd", days }, days <= 1 ? 60 : 300);
}
