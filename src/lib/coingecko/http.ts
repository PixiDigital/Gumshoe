import "server-only";

/**
 * Minimal server-side CoinGecko client.
 * - The API key is read from the environment and only ever sent to CoinGecko.
 * - Responses are cached in memory per instance to stay well under rate limits.
 * - Identical requests that are in flight at the same time share one network call.
 */

type Tier = "pro" | "demo";

const BASE_URL: Record<Tier, string> = {
  pro: "https://pro-api.coingecko.com/api/v3",
  demo: "https://api.coingecko.com/api/v3",
};

const KEY_HEADER: Record<Tier, string> = {
  pro: "x-cg-pro-api-key",
  demo: "x-cg-demo-api-key",
};

const MAX_CACHE_ENTRIES = 800;
const REQUEST_TIMEOUT_MS = 9000;

export class CoinGeckoError extends Error {
  constructor(
    public readonly status: number,
    public readonly path: string,
  ) {
    super(`CoinGecko request failed (${status}) for ${path}`);
    this.name = "CoinGeckoError";
  }
}

export class MissingApiKeyError extends Error {
  constructor() {
    super("COINGECKO_API_KEY is not set. Copy .env.example to .env.local and add your key.");
    this.name = "MissingApiKeyError";
  }
}

function getConfig(): { tier: Tier; key: string } {
  const key = process.env.COINGECKO_API_KEY?.trim();
  if (!key) throw new MissingApiKeyError();
  const tier: Tier = process.env.COINGECKO_API_TIER === "demo" ? "demo" : "pro";
  return { tier, key };
}

type CacheEntry = { expires: number; value: unknown };
const cache = new Map<string, CacheEntry>();
const inFlight = new Map<string, Promise<unknown>>();

function cacheGet(key: string): unknown | undefined {
  const hit = cache.get(key);
  if (!hit) return undefined;
  if (hit.expires < Date.now()) {
    cache.delete(key);
    return undefined;
  }
  return hit.value;
}

function cacheSet(key: string, value: unknown, ttlSeconds: number) {
  if (cache.size >= MAX_CACHE_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, { expires: Date.now() + ttlSeconds * 1000, value });
}

export type QueryParams = Record<string, string | number | boolean | undefined>;

function buildUrl(base: string, path: string, params: QueryParams): string {
  const url = new URL(base + path);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined) url.searchParams.set(k, String(v));
  }
  return url.toString();
}

/**
 * GET a CoinGecko endpoint and parse JSON.
 * @param path endpoint path starting with "/", e.g. "/onchain/networks/solana/tokens/<addr>"
 * @param ttlSeconds how long to cache a successful response
 */
export async function cgGet<T>(path: string, params: QueryParams = {}, ttlSeconds = 60): Promise<T> {
  const { tier, key } = getConfig();
  const url = buildUrl(BASE_URL[tier], path, params);

  const cached = cacheGet(url);
  if (cached !== undefined) return cached as T;

  const pending = inFlight.get(url);
  if (pending) return pending as Promise<T>;

  const request = (async () => {
    const res = await fetch(url, {
      headers: { accept: "application/json", [KEY_HEADER[tier]]: key },
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!res.ok) throw new CoinGeckoError(res.status, path);
    const json = (await res.json()) as T;
    cacheSet(url, json, ttlSeconds);
    return json;
  })();

  inFlight.set(url, request);
  try {
    return await request;
  } finally {
    inFlight.delete(url);
  }
}

/** Like cgGet, but returns null instead of throwing (for optional data). */
export async function cgGetOptional<T>(path: string, params: QueryParams = {}, ttlSeconds = 60): Promise<T | null> {
  try {
    return await cgGet<T>(path, params, ttlSeconds);
  } catch (err) {
    if (err instanceof MissingApiKeyError) throw err;
    return null;
  }
}
