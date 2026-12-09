import "server-only";
import { CoinGeckoError } from "./coingecko/http";
import {
  getCoinNews,
  getTokenData,
  getTokenInfo,
  getPoolTrades,
  getTokenPools,
  getTopHolders,
  searchSolanaPools,
} from "./coingecko/onchain";
import type { Included, LaunchpadDetails, NewsItem, PoolResource, PoolsResponse } from "./coingecko/types";
import { analyzeFunding, getCachedFunding } from "./funding";
import { scoreToken, type RiskInput, type RiskResult } from "./risk/score";
import type { FundingSummary } from "./solana/funding-parse";
import { isSolanaAddress, normaliseQuery } from "./solana/address";

export interface PoolSummary {
  address: string;
  name: string;
  dex: string;
  liquidityUsd: number | null;
  volume24hUsd: number | null;
  createdAt: string | null;
}

export interface HolderSummary {
  address: string;
  label: string | null;
  pct: number;
}

export interface TokenReport {
  address: string;
  name: string;
  symbol: string;
  imageUrl: string | null;
  coingeckoCoinId: string | null;
  priceUsd: number | null;
  priceChange24hPct: number | null;
  marketCapUsd: number | null;
  fdvUsd: number | null;
  volume24hUsd: number | null;
  liquidityUsd: number | null;
  pools: PoolSummary[];
  firstPoolCreatedAt: string | null;
  buys24h: number | null;
  sells24h: number | null;
  holderCount: number | null;
  top10HolderPct: number | null;
  topHolders: HolderSummary[];
  mintAuthority: boolean | null;
  freezeAuthority: boolean | null;
  honeypot: boolean | null;
  websites: string[];
  twitter: string | null;
  telegram: string | null;
  discord: string | null;
  verified: boolean;
  launchpad: LaunchpadDetails | null;
  news: NewsItem[];
  newsChecked: boolean;
  /** Most liquid pool, used for the candle chart. */
  chartPool: string | null;
  priceChange: { h1: number | null; h6: number | null; h24: number | null };
  uniqueBuyers24h: number | null;
  uniqueSellers24h: number | null;
  /** Who funded the largest wallets: counts only. Wallet-level detail is a paid feature (getFundingDetail). */
  funding: FundingSummary | null;
  risk: RiskResult;
  checkedAt: string;
}

/**
 * full: trace wallet funding now (time-limited, cached). cached: use a cached trace only.
 * off: skip it (used when scoring many tokens at once).
 */
export type FundingMode = "full" | "cached" | "off";

/** Pools younger than this, with few trades, are traced from their first buyers too. */
const EARLY_POOL_HOURS = 24;
const EARLY_POOL_MAX_TRADES = 300;

async function earlyBuyers(pool: string | null, poolAgeHours: number | null, trades: number | null): Promise<string[]> {
  if (!pool || poolAgeHours === null || poolAgeHours > EARLY_POOL_HOURS || trades === null || trades > EARLY_POOL_MAX_TRADES) return [];
  try {
    const res = await getPoolTrades(pool);
    const buys = (res?.data ?? [])
      .filter((t) => t.attributes.kind === "buy" && typeof t.attributes.tx_from_address === "string")
      .sort((a, b) => Date.parse(a.attributes.block_timestamp) - Date.parse(b.attributes.block_timestamp));
    const out: string[] = [];
    for (const t of buys) {
      const w = t.attributes.tx_from_address;
      if (isSolanaAddress(w) && !out.includes(w)) out.push(w);
      if (out.length >= 10) break;
    }
    return out;
  } catch {
    return [];
  }
}

export class TokenNotFoundError extends Error {
  constructor(public readonly address: string) {
    super(`Token not found on Solana: ${address}`);
    this.name = "TokenNotFoundError";
  }
}

const num = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : null;
};

/** "no" -> false, "yes"/an address -> true, missing -> null */
function authorityFlag(v: string | null | undefined): boolean | null {
  if (v === null || v === undefined) return null;
  const s = v.trim().toLowerCase();
  if (s === "" || s === "unknown") return null;
  if (s === "no" || s === "none" || s === "false" || s === "disabled" || s === "revoked") return false;
  return true;
}

function honeypotFlag(v: boolean | string | null | undefined): boolean | null {
  if (v === true || v === "true" || v === "yes") return true;
  if (v === false || v === "false" || v === "no") return false;
  return null;
}

/** Wallets that are liquidity pools or burn addresses are not "owners" in the usual sense. */
const NON_OWNER_LABEL = /(pool|amm|vault|liquidity|\blp\b|burn|incinerator|bonding curve)/i;

function dexName(pool: PoolResource, included: Included[] | undefined): string {
  const id = pool.relationships?.dex?.data?.id ?? "";
  const dex = included?.find((x) => x.type === "dex" && x.id === id);
  if (dex && dex.type === "dex") return dex.attributes.name;
  return id ? id.replace(/[-_]/g, " ").replace(/\bsolana\b/i, "").trim() : "Unknown DEX";
}

function summarisePools(res: PoolsResponse | null, fallback: PoolResource[]): PoolSummary[] {
  const pools = res?.data?.length ? res.data : fallback;
  return pools
    .map((p) => ({
      address: p.attributes.address,
      name: p.attributes.name,
      dex: dexName(p, res?.included),
      liquidityUsd: num(p.attributes.reserve_in_usd),
      volume24hUsd: num(p.attributes.volume_usd?.h24),
      createdAt: p.attributes.pool_created_at ?? null,
    }))
    .sort((a, b) => (b.liquidityUsd ?? 0) - (a.liquidityUsd ?? 0));
}

export async function buildReport(address: string, opts: { funding?: FundingMode } = {}): Promise<TokenReport> {
  const fundingMode = opts.funding ?? "full";
  let token;
  try {
    token = await getTokenData(address);
  } catch (err) {
    if (err instanceof CoinGeckoError && (err.status === 404 || err.status === 400)) {
      throw new TokenNotFoundError(address);
    }
    throw err;
  }

  const t = token.data.attributes;
  const includedPools = (token.included ?? []).filter((x): x is PoolResource => x.type === "pool");

  const [info, holders, poolsRes] = await Promise.all([
    getTokenInfo(address),
    getTopHolders(address, 20),
    getTokenPools(address),
  ]);

  const rawPools = poolsRes?.data?.length ? poolsRes.data : includedPools;
  const summed = summarisePools(poolsRes, includedPools);
  // CoinGecko's token-level total is the most reliable liquidity figure. A single pool can
  // report a reserve far above it (badly priced pair), so pool figures are capped at the total.
  const liquidity =
    num(t.total_reserve_in_usd) ?? (summed.length ? summed.reduce((s, p) => s + (p.liquidityUsd ?? 0), 0) : null);
  const pools = summed
    .map((p) => ({
      ...p,
      liquidityUsd: p.liquidityUsd !== null && liquidity !== null ? Math.min(p.liquidityUsd, liquidity) : p.liquidityUsd,
    }))
    .sort((a, b) => (b.liquidityUsd ?? 0) - (a.liquidityUsd ?? 0));
  const topPool = pools[0] ?? null;
  const topRaw = rawPools.find((p) => p.attributes.address === topPool?.address) ?? null;
  const busiestPool = pools.reduce<(typeof pools)[number] | null>(
    (best, p) => ((p.volume24hUsd ?? 0) > (best?.volume24hUsd ?? 0) ? p : best),
    null,
  );

  const coinId = t.coingecko_coin_id ?? info?.data.attributes.coingecko_coin_id ?? null;

  // News and the wallet funding trace run at the same time.
  const newsTask = (coinId ? getCoinNews(coinId) : Promise.resolve(null)).then(
    (value) => ({ ok: true as const, value }),
    (error: unknown) => ({ ok: false as const, error }),
  );

  // Trading activity across all known pools.
  let buys: number | null = null;
  let sells: number | null = null;
  let buyers: number | null = null;
  let sellers: number | null = null;
  for (const p of rawPools) {
    const tx = p.attributes.transactions?.h24;
    if (tx) {
      buys = (buys ?? 0) + (tx.buys ?? 0);
      sells = (sells ?? 0) + (tx.sells ?? 0);
      buyers = (buyers ?? 0) + (tx.buyers ?? 0);
      sellers = (sellers ?? 0) + (tx.sellers ?? 0);
    }
  }

  const createdTimes = pools
    .map((p) => (p.createdAt ? Date.parse(p.createdAt) : NaN))
    .filter((n) => Number.isFinite(n));
  const firstCreated = createdTimes.length ? Math.min(...createdTimes) : null;

  // Holders: prefer the detailed list (minus pool and burn wallets), fall back to the summary.
  const ia = info?.data.attributes;
  const holderList = holders?.data.attributes.holders ?? [];
  const owners: HolderSummary[] = holderList
    .map((h) => ({ address: h.address, label: h.label ?? null, pct: num(h.percentage) ?? 0 }))
    .filter((h) => !(h.label && NON_OWNER_LABEL.test(h.label)));
  const sumPct = (n: number) => owners.slice(0, n).reduce((s, h) => s + h.pct, 0);
  const top10 = owners.length ? sumPct(10) : num(ia?.holders?.distribution_percentage?.top_10);
  const top3 = owners.length >= 3 ? sumPct(3) : null;

  const priceChange = num(topRaw?.attributes.price_change_percentage?.h24);

  const tokenAddress = t.address ?? address;
  const poolAgeHours = firstCreated ? (Date.now() - firstCreated) / 3_600_000 : null;
  let funding: FundingSummary | null = null;
  if (fundingMode !== "off") {
    try {
      const analysis =
        fundingMode === "cached"
          ? await getCachedFunding(tokenAddress)
          : await analyzeFunding({
              token: tokenAddress,
              holders: owners.map((h) => ({ address: h.address, pct: h.pct })),
              earlyBuyers: await earlyBuyers((busiestPool ?? topPool)?.address ?? null, poolAgeHours, buys !== null && sells !== null ? buys + sells : null),
            });
      funding = analysis?.summary ?? null;
    } catch (err) {
      console.error("[report] funding trace failed:", err instanceof Error ? err.message : err);
    }
  }

  const newsResult = await newsTask;
  if (!newsResult.ok) throw newsResult.error;
  const newsRes = newsResult.value;
  const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
  const news = newsRes ?? [];
  const recentNews = newsRes ? news.filter((n) => Date.parse(n.posted_at) >= weekAgo).length : null;

  const input: RiskInput = {
    top10HolderPct: top10,
    top3HolderPct: top3,
    mintAuthority: authorityFlag(ia?.mint_authority),
    freezeAuthority: authorityFlag(ia?.freeze_authority),
    honeypot: honeypotFlag(ia?.is_honeypot),
    liquidityUsd: liquidity,
    topPoolLiquidityUsd: topPool?.liquidityUsd ?? null,
    poolAgeHours,
    buys24h: buys,
    sells24h: sells,
    volume24hUsd: num(t.volume_usd?.h24),
    priceChange24hPct: priceChange,
    recentNewsCount: recentNews,
    funding,
  };

  return {
    address: tokenAddress,
    name: t.name,
    symbol: t.symbol,
    imageUrl: t.image_url && t.image_url !== "missing.png" ? t.image_url : (ia?.image_url ?? null),
    coingeckoCoinId: coinId,
    priceUsd: num(t.price_usd),
    priceChange24hPct: priceChange,
    marketCapUsd: num(t.market_cap_usd),
    fdvUsd: num(t.fdv_usd),
    volume24hUsd: num(t.volume_usd?.h24),
    liquidityUsd: liquidity,
    pools: pools.slice(0, 5),
    firstPoolCreatedAt: firstCreated ? new Date(firstCreated).toISOString() : null,
    buys24h: buys,
    sells24h: sells,
    uniqueBuyers24h: buyers,
    uniqueSellers24h: sellers,
    // The chart follows the pool where most trading happens (live price), not the deepest one.
    chartPool: (busiestPool ?? topPool)?.address ?? null,
    priceChange: {
      h1: num(topRaw?.attributes.price_change_percentage?.h1),
      h6: num(topRaw?.attributes.price_change_percentage?.h6),
      h24: priceChange,
    },
    holderCount: num(ia?.holders?.count),
    top10HolderPct: top10,
    topHolders: owners.slice(0, 5),
    mintAuthority: input.mintAuthority,
    freezeAuthority: input.freezeAuthority,
    honeypot: input.honeypot,
    websites: (ia?.websites ?? []).filter((w) => /^https?:\/\//i.test(w)).slice(0, 3),
    twitter: ia?.twitter_handle ?? null,
    telegram: ia?.telegram_handle ?? null,
    discord: ia?.discord_url ?? null,
    verified: ia?.gt_verified === true,
    launchpad: ia?.launchpad_details ?? t.launchpad_details ?? null,
    news: news.slice(0, 8),
    newsChecked: newsRes !== null,
    funding,
    risk: scoreToken(input),
    checkedAt: new Date().toISOString(),
  };
}

export interface TokenCandidate {
  address: string;
  name: string;
  symbol: string;
  imageUrl: string | null;
  liquidityUsd: number | null;
}

/**
 * Turn user input (address or ticker) into token candidates.
 * Tickers are not unique: copycats use the same symbol, so listed tokens come first, then the most liquid matches.
 */
export async function resolveQuery(raw: string): Promise<TokenCandidate[]> {
  const q = normaliseQuery(raw);
  if (!q) return [];
  if (isSolanaAddress(q)) return [{ address: q, name: "", symbol: "", imageUrl: null, liquidityUsd: null }];

  const res = await searchSolanaPools(q);
  if (!res) return [];
  const tokens = new Map<string, TokenCandidate>();
  // Tokens with a CoinGecko listing. Pools report their own liquidity, which copycat tokens
  // can inflate, so a listed token wins over an unlisted one with the same ticker.
  const listed = new Set<string>();
  // Some tickers carry a leading "$" on chain (dogwifhat is "$WIF").
  const bare = (s: string) => s.replace(/^\$+/, "").toLowerCase();
  const want = bare(q);
  for (const pool of res.data) {
    const baseId = pool.relationships?.base_token?.data?.id;
    const tok = res.included?.find((x) => x.type === "token" && x.id === baseId);
    if (!tok || tok.type !== "token") continue;
    const sym = tok.attributes.symbol ?? "";
    if (bare(sym) !== want && !tok.attributes.name.toLowerCase().includes(want)) continue;
    const liq = num(pool.attributes.reserve_in_usd);
    if (tok.attributes.coingecko_coin_id) listed.add(tok.attributes.address);
    const prev = tokens.get(tok.attributes.address);
    tokens.set(tok.attributes.address, {
      address: tok.attributes.address,
      name: tok.attributes.name,
      symbol: sym,
      imageUrl: tok.attributes.image_url && tok.attributes.image_url !== "missing.png" ? tok.attributes.image_url : null,
      liquidityUsd: (prev?.liquidityUsd ?? 0) + (liq ?? 0),
    });
  }
  return [...tokens.values()]
    .sort((a, b) => {
      const exact = (c: TokenCandidate) => (bare(c.symbol) === want ? 1 : 0);
      const isListed = (c: TokenCandidate) => (listed.has(c.address) ? 1 : 0);
      return exact(b) - exact(a) || isListed(b) - isListed(a) || (b.liquidityUsd ?? 0) - (a.liquidityUsd ?? 0);
    })
    .slice(0, 6);
}
