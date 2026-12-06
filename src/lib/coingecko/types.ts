/** Raw CoinGecko response shapes (only the fields Gumshoe reads). */

export type Timeframes<T> = Partial<Record<"m5" | "m15" | "m30" | "h1" | "h6" | "h24", T>>;

export interface TxCounts {
  buys?: number;
  sells?: number;
  buyers?: number;
  sellers?: number;
}

export interface Rel {
  data?: { id: string; type: string } | null;
}

export interface PoolResource {
  id: string;
  type: "pool";
  attributes: {
    address: string;
    name: string;
    pool_created_at?: string | null;
    base_token_price_usd?: string | null;
    quote_token_price_usd?: string | null;
    token_price_usd?: string | null;
    fdv_usd?: string | null;
    market_cap_usd?: string | null;
    reserve_in_usd?: string | null;
    price_change_percentage?: Timeframes<string | null>;
    transactions?: Timeframes<TxCounts>;
    volume_usd?: Timeframes<string | null>;
  };
  relationships?: {
    base_token?: Rel;
    quote_token?: Rel;
    dex?: Rel;
    network?: Rel;
  };
}

export interface TokenIncluded {
  id: string;
  type: "token";
  attributes: {
    address: string;
    name: string;
    symbol: string;
    image_url?: string | null;
    coingecko_coin_id?: string | null;
  };
}

export interface DexIncluded {
  id: string;
  type: "dex";
  attributes: { name: string };
}

export type Included = PoolResource | TokenIncluded | DexIncluded;

export interface TokenDataResponse {
  data: {
    id: string;
    attributes: {
      address: string;
      name: string;
      symbol: string;
      decimals?: number;
      image_url?: string | null;
      coingecko_coin_id?: string | null;
      price_usd?: string | null;
      fdv_usd?: string | null;
      market_cap_usd?: string | null;
      total_reserve_in_usd?: string | null;
      volume_usd?: { h24?: string | null };
      launchpad_details?: LaunchpadDetails | null;
    };
    relationships?: { top_pools?: { data?: Array<{ id: string; type: string }> } };
  };
  included?: Included[];
}

export interface LaunchpadDetails {
  graduation_percentage?: number | null;
  completed?: boolean | null;
  completed_at?: string | null;
  migrated_destination_pool_address?: string | null;
}

export interface TokenInfoResponse {
  data: {
    attributes: {
      name?: string;
      symbol?: string;
      image_url?: string | null;
      coingecko_coin_id?: string | null;
      websites?: string[] | null;
      description?: string | null;
      discord_url?: string | null;
      telegram_handle?: string | null;
      twitter_handle?: string | null;
      gt_score?: number | null;
      gt_verified?: boolean | null;
      holders?: {
        count?: number | null;
        distribution_percentage?: Record<string, string | number | null> | null;
        last_updated?: string | null;
      } | null;
      mint_authority?: string | null;
      freeze_authority?: string | null;
      is_honeypot?: boolean | string | null;
      launchpad_details?: LaunchpadDetails | null;
    };
  };
}

export interface TopHoldersResponse {
  data: {
    attributes: {
      last_updated_at?: string | null;
      holders?: Array<{
        rank?: number;
        address: string;
        label?: string | null;
        amount?: string | null;
        percentage?: string | number | null;
        value?: string | null;
      }>;
    };
  };
}

export interface PoolsResponse {
  data: PoolResource[];
  included?: Included[];
}

export interface OhlcvResponse {
  data: { attributes: { ohlcv_list: Array<[number, number, number, number, number, number]> } };
}

export interface NewsItem {
  title: string;
  url: string;
  image?: string | null;
  author?: string | null;
  posted_at: string;
  type?: string;
  source_name?: string | null;
}

export interface RwaMarketItem {
  id: string;
  symbol: string;
  name: string;
  asset_type: string;
  image?: string | null;
  tokenized_market_data?: {
    current_price?: number | null;
    market_cap?: number | null;
    total_volume?: number | null;
    price_change_percentage_24h?: number | null;
    last_updated?: string | null;
  } | null;
}

export interface RwaDetail {
  id: string;
  symbol: string;
  name: string;
  asset_type: string;
  image?: { thumb?: string; small?: string; large?: string } | null;
  last_updated?: string | null;
  tokens?: Array<{
    id: string;
    symbol: string;
    name: string;
    platforms?: Record<string, string | null> | null;
    issuer_details?: { id?: string; name?: string } | null;
  }> | null;
  tokenized_market_data?: {
    current_price?: number | null;
    market_cap?: number | null;
    total_volume?: number | null;
    high_24h?: number | null;
    low_24h?: number | null;
    price_change_percentage_24h?: number | null;
    price_change_percentage_7d_in_currency?: number | null;
    price_change_percentage_30d_in_currency?: number | null;
    last_updated?: string | null;
  } | null;
  perps_market_data?: { volume_24h?: number | null; open_interest_24h?: number | null } | null;
}

export interface RwaChartResponse {
  tokenized_prices?: Array<[number, number]>;
  tokenized_total_volumes?: Array<[number, number]>;
}

export interface DerivativeTicker {
  market: string;
  symbol: string;
  index_id?: string | null;
  price?: string | number | null;
  price_percentage_change_24h?: number | null;
  contract_type?: string | null;
  index?: number | null;
  basis?: number | null;
  spread?: number | null;
  funding_rate?: number | null;
  open_interest?: number | null;
  volume_24h?: number | null;
  last_traded_at?: number | null;
  expired_at?: number | null;
}
