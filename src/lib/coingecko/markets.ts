import "server-only";
import { cgGetOptional } from "./http";

/** Top cryptocurrencies by market cap, the global market and trending coins (CoinGecko). */

type MarketCoin = {
  id: string;
  symbol: string;
  name: string;
  image: string | null;
  current_price: number | null;
  market_cap: number | null;
  market_cap_rank: number | null;
  total_volume: number | null;
  price_change_percentage_1h_in_currency?: number | null;
  price_change_percentage_24h_in_currency?: number | null;
  price_change_percentage_7d_in_currency?: number | null;
  sparkline_in_7d?: { price: number[] } | null;
};

export type TopCoin = {
  id: string;
  rank: number | null;
  name: string;
  symbol: string;
  image: string | null;
  price: number | null;
  change1h: number | null;
  change24h: number | null;
  change7d: number | null;
  volume24h: number | null;
  marketCap: number | null;
  /** Last 7 days, thinned to about 42 points for a small line. */
  spark: number[];
};

export type MarketOverview = {
  marketCap: number | null;
  volume24h: number | null;
  marketCapChange24h: number | null;
  btcDominance: number | null;
  ethDominance: number | null;
  activeCoins: number | null;
};

export type TrendingCoin = { id: string; name: string; symbol: string; image: string | null; price: number | null; change24h: number | null };

export type TopPage = {
  coins: TopCoin[];
  overview: MarketOverview | null;
  trending: TrendingCoin[];
  gainers: TrendingCoin[];
  at: number;
};

const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

function thin(points: number[] | undefined, target = 42): number[] {
  if (!points?.length) return [];
  const step = Math.max(1, Math.floor(points.length / target));
  const out = points.filter((_, i) => i % step === 0);
  if (out[out.length - 1] !== points[points.length - 1]) out.push(points[points.length - 1]);
  return out;
}

function toCoin(c: MarketCoin): TopCoin {
  return {
    id: c.id,
    rank: num(c.market_cap_rank),
    name: c.name,
    symbol: c.symbol.toUpperCase(),
    image: c.image ?? null,
    price: num(c.current_price),
    change1h: num(c.price_change_percentage_1h_in_currency),
    change24h: num(c.price_change_percentage_24h_in_currency),
    change7d: num(c.price_change_percentage_7d_in_currency),
    volume24h: num(c.total_volume),
    marketCap: num(c.market_cap),
    spark: thin(c.sparkline_in_7d?.price),
  };
}

/** The top 250 coins by market cap (one call: the table shows 100, gainers come from all 250). */
function getMarkets() {
  return cgGetOptional<MarketCoin[]>(
    `/coins/markets`,
    { vs_currency: "usd", order: "market_cap_desc", per_page: 250, page: 1, sparkline: true, price_change_percentage: "1h,24h,7d" },
    30,
  );
}

type GlobalResponse = {
  data?: {
    active_cryptocurrencies?: number;
    total_market_cap?: { usd?: number };
    total_volume?: { usd?: number };
    market_cap_percentage?: { btc?: number; eth?: number };
    market_cap_change_percentage_24h_usd?: number;
  };
};

function getGlobal() {
  return cgGetOptional<GlobalResponse>(`/global`, {}, 60);
}

type TrendingResponse = {
  coins?: { item: { id: string; name: string; symbol: string; small?: string; thumb?: string; data?: { price?: number; price_change_percentage_24h?: { usd?: number } } } }[];
};

function getTrending() {
  return cgGetOptional<TrendingResponse>(`/search/trending`, {}, 300);
}

/** Everything the Top 100 page shows. Each part can be missing on its own. */
export async function loadTopPage(): Promise<TopPage | null> {
  const [markets, global, trending] = await Promise.all([getMarkets(), getGlobal().catch(() => null), getTrending().catch(() => null)]);
  if (!markets) return null;
  const all = markets.map(toCoin);

  const g = global?.data;
  const overview: MarketOverview | null = g
    ? {
        marketCap: num(g.total_market_cap?.usd),
        volume24h: num(g.total_volume?.usd),
        marketCapChange24h: num(g.market_cap_change_percentage_24h_usd),
        btcDominance: num(g.market_cap_percentage?.btc),
        ethDominance: num(g.market_cap_percentage?.eth),
        activeCoins: num(g.active_cryptocurrencies),
      }
    : null;

  const trendingCoins: TrendingCoin[] = (trending?.coins ?? []).slice(0, 5).map(({ item }) => ({
    id: item.id,
    name: item.name,
    symbol: item.symbol.toUpperCase(),
    image: item.small ?? item.thumb ?? null,
    price: num(item.data?.price),
    change24h: num(item.data?.price_change_percentage_24h?.usd),
  }));

  // Gainers among the top 250 with real trading (keeps thin coins out).
  const gainers: TrendingCoin[] = all
    .filter((c) => c.change24h !== null && (c.volume24h ?? 0) >= 1_000_000)
    .sort((a, b) => (b.change24h ?? 0) - (a.change24h ?? 0))
    .slice(0, 5)
    .map((c) => ({ id: c.id, name: c.name, symbol: c.symbol, image: c.image, price: c.price, change24h: c.change24h }));

  return { coins: all.slice(0, 100), overview, trending: trendingCoins, gainers, at: Date.now() };
}
