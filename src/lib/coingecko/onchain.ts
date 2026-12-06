import "server-only";
import { cgGet, cgGetOptional } from "./http";
import type {
  DerivativeTicker,
  Included,
  PoolResource,
  NewsItem,
  RwaChartResponse,
  RwaDetail,
  OhlcvResponse,
  PoolsResponse,
  RwaMarketItem,
  TokenDataResponse,
  TokenInfoResponse,
  TopHoldersResponse,
} from "./types";

export const NETWORK = "solana";
const base = `/onchain/networks/${NETWORK}`;

/** Price, market cap, liquidity, 24h volume and top pools. Throws if the token is unknown. */
export function getTokenData(address: string) {
  return cgGet<TokenDataResponse>(`${base}/tokens/${address}`, { include: "top_pools" }, 30);
}

/** Websites, socials, holders, mint/freeze authority, honeypot flag. */
export function getTokenInfo(address: string) {
  return cgGetOptional<TokenInfoResponse>(`${base}/tokens/${address}/info`, {}, 300);
}

/** Largest wallets (Analyst plan and above). */
export function getTopHolders(address: string, holders = 10) {
  return cgGetOptional<TopHoldersResponse>(`${base}/tokens/${address}/top_holders`, { holders }, 300);
}

/** Pools where the token trades, with DEX names. */
export function getTokenPools(address: string) {
  return cgGetOptional<PoolsResponse>(`${base}/tokens/${address}/pools`, { include: "dex,base_token,quote_token" }, 60);
}

/** Candles for one pool. Empty intervals are filled so quiet tokens still draw a full chart. */
export function getPoolOhlcv(poolAddress: string, unit: "minute" | "hour" | "day", aggregate: number, limit: number) {
  return cgGetOptional<OhlcvResponse>(
    `${base}/pools/${poolAddress}/ohlcv/${unit}`,
    { aggregate, limit, currency: "usd", token: "base", include_empty_intervals: true },
    unit === "day" ? 600 : unit === "hour" ? 120 : 30,
  );
}

/** Search Solana pools by symbol, name or address. */
export function searchSolanaPools(query: string) {
  return cgGetOptional<PoolsResponse>(`/onchain/search/pools`, { query, network: NETWORK, include: "base_token,quote_token,dex" }, 120);
}

/** Latest news for a CoinGecko coin id (Analyst plan and above). */
export function getCoinNews(coinId: string) {
  return cgGetOptional<NewsItem[]>(`/news`, { coin_id: coinId, per_page: 8, type: "news" }, 600);
}

export type ExploreSort = "h24_volume_usd_desc" | "fdv_usd_desc";

/** Solana pools ranked by 24h volume or valuation (Analyst plan and above). */
export function getSolanaMegafilter(sort: ExploreSort, page = 1) {
  return cgGetOptional<PoolsResponse>(
    `/onchain/pools/megafilter`,
    {
      networks: NETWORK,
      sort,
      page,
      include: "base_token,quote_token,dex",
      reserve_in_usd_min: 50000,
      ...(sort === "fdv_usd_desc" ? { checks: "on_coingecko" } : {}),
    },
    120,
  );
}

/** Tokenized stocks or ETFs with market data. */
export function getRwaMarkets(assetType: "stock" | "etf") {
  return cgGetOptional<RwaMarketItem[]>(
    `/rwas/markets`,
    { asset_type: assetType, order: "market_cap_desc", per_page: 100, price_change_percentage: "24h" },
    300,
  );
}

/** One tokenized stock / ETF with its tokens (and contract addresses per chain). */
export function getRwa(id: string) {
  return cgGetOptional<RwaDetail>(
    `/rwas/${encodeURIComponent(id)}`,
    { tokens: true, tokenized_market_data: true, perps_market_data: true },
    300,
  );
}

/** Tokenized price history for a stock / ETF. */
export function getRwaChart(id: string, days: number | "max") {
  return cgGetOptional<RwaChartResponse>(`/rwas/${encodeURIComponent(id)}/market_chart`, { days }, days === 1 ? 120 : 600);
}

/** All derivatives tickers (perpetuals and futures) across exchanges. */
export function getDerivatives() {
  return cgGetOptional<DerivativeTicker[]>(`/derivatives`, {}, 120);
}

/** Latest crypto news (all coins). */
export async function getLatestNews(perPage = 12) {
  const res = await cgGetOptional<NewsItem[]>(`/news`, { per_page: 20, type: "news", language: "en" }, 300);
  if (!res) return null;
  // Some English feeds still carry non-Latin headlines; keep the page readable for English users.
  const latin = res.filter((n) => {
    const nonLatin = (n.title.match(/[^\u0000-\u024F\u2000-\u206F\s]/g) ?? []).length;
    return nonLatin / Math.max(1, n.title.length) < 0.2;
  });
  return latin.slice(0, perPage);
}

/** News for a coin id, more items (used on asset and perps pages). */
export function getNewsFor(coinId: string, perPage = 8) {
  return cgGetOptional<NewsItem[]>(`/news`, { coin_id: coinId, per_page: perPage, type: "news" }, 600);
}

/** Map a ticker (e.g. SOL) to the CoinGecko coin id of the largest coin with that symbol. */
export async function coinIdForSymbol(symbol: string): Promise<string | null> {
  const res = await cgGetOptional<Array<{ id: string; symbol: string; market_cap?: number | null }>>(
    `/coins/markets`,
    { vs_currency: "usd", symbols: symbol.toLowerCase(), include_tokens: "top", per_page: 5 },
    3600,
  );
  if (!res?.length) return null;
  return [...res].sort((a, b) => (b.market_cap ?? 0) - (a.market_cap ?? 0))[0].id;
}

/** Live news or guides from CoinGecko. Guides need a coin id. Pages 1-20, up to 20 items each. */
export function getNewsPage(opts: { coinId?: string; type?: "news" | "guides" | "all"; page?: number; perPage?: number }) {
  return cgGetOptional<NewsItem[]>(
    `/news`,
    { coin_id: opts.coinId, type: opts.type ?? "news", page: opts.page ?? 1, per_page: opts.perPage ?? 20, language: "en" },
    60,
  );
}

/** Market data for a few coins by CoinGecko id. */
export function getCoinMarkets(ids: string[]) {
  return cgGetOptional<
    Array<{
      id: string;
      symbol: string;
      name: string;
      image?: string;
      current_price?: number | null;
      market_cap?: number | null;
      market_cap_rank?: number | null;
      total_volume?: number | null;
      price_change_percentage_24h?: number | null;
      price_change_percentage_7d_in_currency?: number | null;
      ath?: number | null;
      circulating_supply?: number | null;
    }>
  >(`/coins/markets`, { vs_currency: "usd", ids: ids.join(","), price_change_percentage: "7d" }, 60);
}

export type MultiTokenItem = {
  id: string;
  attributes: {
    address: string;
    name: string | null;
    symbol: string | null;
    decimals: number | null;
    image_url: string | null;
    coingecko_coin_id: string | null;
    price_usd: string | null;
    fdv_usd: string | null;
    market_cap_usd: string | null;
    total_reserve_in_usd: string | null;
    volume_usd?: { h24?: string | null } | null;
  };
};

/** Price and basic data for up to 50 Solana tokens per call (Analyst plan and above). Unknown tokens are skipped. */
export async function getTokensMulti(addresses: string[]): Promise<Map<string, MultiTokenItem["attributes"]>> {
  const out = new Map<string, MultiTokenItem["attributes"]>();
  const unique = [...new Set(addresses)];
  const chunks: string[][] = [];
  for (let i = 0; i < unique.length; i += 50) chunks.push(unique.slice(i, i + 50));
  const results = await Promise.all(
    chunks.map((c) => cgGetOptional<{ data: MultiTokenItem[] }>(`${base}/tokens/multi/${c.join(",")}`, { include_inactive_source: "true" }, 60)),
  );
  for (const r of results) for (const t of r?.data ?? []) out.set(t.attributes.address, t.attributes);
  return out;
}

/** Solana pools with the biggest 1h moves, up or down. Liquidity and volume floors keep out dust pools. */
export function getSolanaMovers(direction: "up" | "down", page = 1) {
  return cgGetOptional<PoolsResponse>(
    `/onchain/pools/megafilter`,
    {
      networks: NETWORK,
      sort: direction === "up" ? "h1_price_change_percentage_desc" : "h1_price_change_percentage_asc",
      page,
      include: "base_token",
      reserve_in_usd_min: 30000,
      h24_volume_usd_min: 50000,
    },
    60,
  );
}

/* ---------------- Terminal ---------------- */

export type TrendingDuration = "5m" | "1h" | "6h" | "24h";

/** Trending Solana pools (20 per page). */
export function getTrendingPools(duration: TrendingDuration, page = 1) {
  return cgGetOptional<PoolsResponse>(`${base}/trending_pools`, { duration, page, include: "base_token,quote_token,dex" }, 60);
}

export type TerminalSort =
  | "h24_volume_usd_desc"
  | "pool_created_at_desc"
  | "h24_price_change_percentage_desc"
  | "h24_price_change_percentage_asc"
  | "h24_tx_count_desc"
  | "reserve_in_usd_desc";

/** Any Solana pool list from the megafilter (20 per page). Small floors keep dust pools out. */
export function getTerminalPools(sort: TerminalSort, page = 1) {
  const fresh = sort === "pool_created_at_desc";
  return cgGetOptional<PoolsResponse>(
    `/onchain/pools/megafilter`,
    {
      networks: NETWORK,
      sort,
      page,
      include: "base_token,quote_token,dex",
      reserve_in_usd_min: fresh ? 5000 : 20000,
      ...(fresh ? {} : { h24_volume_usd_min: 10000 }),
    },
    // New pairs are shown live, so that list is cached for less time.
    fresh ? 10 : 60,
  );
}

/** One Solana pool with its tokens and DEX. */
export function getPool(address: string) {
  return cgGetOptional<{ data: PoolResource; included?: Included[] }>(`${base}/pools/${address}`, { include: "base_token,quote_token,dex" }, 30);
}

export type PoolTrade = {
  id: string;
  attributes: {
    tx_hash: string;
    tx_from_address: string;
    block_timestamp: string;
    kind: "buy" | "sell";
    volume_in_usd: string | null;
    from_token_amount: string | null;
    to_token_amount: string | null;
    price_from_in_usd: string | null;
    price_to_in_usd: string | null;
  };
};

/** Last trades of a pool (up to 300 from the past 24 hours). */
export function getPoolTrades(address: string) {
  return cgGetOptional<{ data: PoolTrade[] }>(`${base}/pools/${address}/trades`, { token: "base" }, 3);
}
