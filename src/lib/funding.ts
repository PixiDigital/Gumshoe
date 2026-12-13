import "server-only";
import { kv } from "@/lib/kv";
import { allowShared } from "@/lib/rate-limit";
import { isSolanaAddress } from "@/lib/solana/address";
import { rpc, RpcBusyError } from "@/lib/solana/rpc";
import {
  funderFromTransaction,
  groupByFunder,
  summarize,
  type FundingGroup,
  type FundingSummary,
  type ParsedTransaction,
  type TracedWallet,
  type WalletFunding,
} from "@/lib/solana/funding-parse";

/**
 * Wallet funding trace: for the largest holders (and the first buyers of a brand-new pool)
 * find who sent each wallet its first SOL, then group wallets that share a source.
 *
 * Read-only public chain data through our own RPC (SOLANA_RPC_URL). Every call has a time
 * budget, the number of wallets and pages is capped, and results are cached in KV:
 * a wallet's first funder never changes, so it is kept for a long time.
 */

const MAX_HOLDERS = 10;
const MAX_EARLY_BUYERS = 8;
const MAX_WALLETS = 18;
/** Pages of 1000 signatures we walk back to reach a wallet's first transaction. */
const MAX_SIG_PAGES = 2;
/** Oldest transactions we read to find the first SOL that came in. */
const OLDEST_TXS = 4;
const CONCURRENCY = 2;
/** Rate-limit answers we accept (each followed by a short pause) before stopping the trace. */
const MAX_BUSY_HITS = 3;
const DEFAULT_BUDGET_MS = 8_000;
/** Extra time for the "is this funder an exchange or bot" check after tracing. */
const BUSY_CHECK_MS = 1_500;
/** A funder with 1000+ transactions inside this window is treated as a busy wallet. */
const BUSY_WINDOW_S = 3 * 86_400;

/** Site-wide caps on new (uncached) token traces, so RPC credits cannot be drained. */
const NEW_TRACES_PER_MINUTE = 20;
const NEW_TRACES_PER_DAY = 2_000;

const DAY = 86_400;
const TTL = { found: 180 * DAY, old: 30 * DAY, none: 7 * DAY, busy: 7 * DAY, tokenComplete: 30 * 60, tokenPartial: 90 };

const KEY = {
  wallet: (w: string) => `fund:w:v1:${w}`,
  busy: (w: string) => `fund:busy:v1:${w}`,
  token: (t: string) => `fund:t:v1:${t}`,
};

export interface FundingAnalysis {
  summary: FundingSummary;
  wallets: TracedWallet[];
  groups: FundingGroup[];
  checkedAt: string;
}

export interface FundingInput {
  token: string;
  /** Holders in order of size, pool and burn wallets already removed. */
  holders: { address: string; pct: number }[];
  /** First buyers of a brand-new pool, oldest first. Empty for older pools. */
  earlyBuyers: string[];
}

class OutOfTime extends Error {}

type Ctx = { deadline: number; stopped: boolean; busyHits: number };

type SigInfo = { signature: string; blockTime?: number | null; err?: unknown };

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function call<T>(ctx: Ctx, method: string, params: unknown[]): Promise<T> {
  for (;;) {
    const left = ctx.deadline - Date.now();
    if (ctx.stopped || left < 400) throw new OutOfTime();
    try {
      return await rpc<T>(method, params, { timeoutMs: Math.min(left, 8_000) });
    } catch (err) {
      if (!(err instanceof RpcBusyError)) throw err;
      // Rate limited: back off a little, and stop the whole trace after a few hits
      // instead of hammering the provider.
      ctx.busyHits++;
      if (ctx.busyHits >= MAX_BUSY_HITS) {
        ctx.stopped = true;
        throw err;
      }
      await pause(700 * ctx.busyHits);
    }
  }
}

async function getTx(ctx: Ctx, signature: string): Promise<ParsedTransaction | null> {
  const cfg = { encoding: "jsonParsed", commitment: "confirmed" };
  try {
    return await call<ParsedTransaction | null>(ctx, "getTransaction", [signature, { ...cfg, maxSupportedTransactionVersion: 1 }]);
  } catch (err) {
    if (err instanceof OutOfTime || err instanceof RpcBusyError) throw err;
    // Providers that do not know transaction version 1 yet.
    return await call<ParsedTransaction | null>(ctx, "getTransaction", [signature, { ...cfg, maxSupportedTransactionVersion: 0 }]);
  }
}

async function readJson<T>(key: string): Promise<T | null> {
  try {
    const raw = await kv.get(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

async function writeJson(key: string, value: unknown, ttl: number): Promise<void> {
  try {
    await kv.set(key, JSON.stringify(value), ttl);
  } catch (err) {
    console.error("[funding] cache write failed", err instanceof Error ? err.message : err);
  }
}

/** Who sent this wallet its first SOL. Throws OutOfTime / RpcError when it cannot finish. */
async function traceWallet(ctx: Ctx, wallet: string): Promise<WalletFunding> {
  const cached = await readJson<WalletFunding>(KEY.wallet(wallet));
  if (cached) return cached;

  let before: string | undefined;
  let lastPage: SigInfo[] = [];
  let reachedStart = false;
  for (let page = 0; page < MAX_SIG_PAGES; page++) {
    const sigs = await call<SigInfo[]>(ctx, "getSignaturesForAddress", [wallet, { limit: 1000, commitment: "confirmed", ...(before ? { before } : {}) }]);
    if (sigs.length) lastPage = sigs;
    if (sigs.length < 1000) {
      reachedStart = true;
      break;
    }
    before = sigs[sigs.length - 1].signature;
  }

  let result: WalletFunding;
  if (!reachedStart) {
    result = { status: "old", funder: null, lamports: null, fundedAt: null, signature: null, firstSeen: null };
  } else {
    const firstSeen = lastPage.length ? (lastPage[lastPage.length - 1].blockTime ?? null) : null;
    result = { status: "none", funder: null, lamports: null, fundedAt: null, signature: null, firstSeen };
    const oldest = lastPage.slice(-OLDEST_TXS).reverse().filter((s) => !s.err);
    for (const s of oldest) {
      const tx = await getTx(ctx, s.signature);
      const hit = funderFromTransaction(tx, wallet);
      if (hit && isSolanaAddress(hit.funder)) {
        result = { status: "found", funder: hit.funder, lamports: hit.lamports, fundedAt: tx?.blockTime ?? s.blockTime ?? null, signature: s.signature, firstSeen };
        break;
      }
    }
  }
  await writeJson(KEY.wallet(wallet), result, TTL[result.status]);
  return result;
}

/** Who sent this wallet its first SOL (cached for a long time). Null when it cannot be found in time. */
export async function firstFunder(wallet: string, budgetMs = 6_000): Promise<WalletFunding | null> {
  const ctx: Ctx = { deadline: Date.now() + budgetMs, stopped: false, busyHits: 0 };
  try {
    return await traceWallet(ctx, wallet);
  } catch (err) {
    if (!(err instanceof OutOfTime)) console.error("[funding] first funder failed:", err instanceof Error ? err.message : err);
    return null;
  }
}

/** A funder with very many recent transactions: usually an exchange hot wallet or a bot. */
async function isBusyWallet(ctx: Ctx, address: string): Promise<boolean> {
  const cached = await readJson<{ busy: boolean }>(KEY.busy(address));
  if (cached) return cached.busy;
  const sigs = await call<SigInfo[]>(ctx, "getSignaturesForAddress", [address, { limit: 1000, commitment: "confirmed" }]);
  const newest = sigs[0]?.blockTime ?? null;
  const oldest = sigs[sigs.length - 1]?.blockTime ?? null;
  const busy = sigs.length === 1000 && newest !== null && oldest !== null && newest - oldest < BUSY_WINDOW_S;
  await writeJson(KEY.busy(address), { busy }, TTL.busy);
  return busy;
}

async function pool<T>(items: T[], size: number, fn: (item: T) => Promise<void>): Promise<void> {
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const item = items[next++];
      await fn(item);
    }
  };
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, worker));
}

export function walletsToTrace(input: FundingInput): TracedWallet[] {
  const seen = new Set<string>();
  const out: TracedWallet[] = [];
  input.holders.slice(0, MAX_HOLDERS).forEach((h, i) => {
    if (!isSolanaAddress(h.address) || seen.has(h.address)) return;
    seen.add(h.address);
    out.push({ address: h.address, role: "holder", rank: i + 1, pct: h.pct, funding: null });
  });
  let rank = 0;
  for (const b of input.earlyBuyers) {
    if (rank >= MAX_EARLY_BUYERS || out.length >= MAX_WALLETS) break;
    rank++;
    if (!isSolanaAddress(b) || seen.has(b)) continue;
    seen.add(b);
    out.push({ address: b, role: "early_buyer", rank, pct: null, funding: null });
  }
  return out.slice(0, MAX_WALLETS);
}

/** Cached result only (no RPC calls). */
export async function getCachedFunding(token: string): Promise<FundingAnalysis | null> {
  return readJson<FundingAnalysis>(KEY.token(token));
}

/**
 * Traces the wallets within the time budget. Never throws: on any failure it returns what
 * it has, marked as incomplete, or null when nothing could be traced.
 */
export async function analyzeFunding(input: FundingInput, budgetMs = DEFAULT_BUDGET_MS): Promise<FundingAnalysis | null> {
  const cached = await getCachedFunding(input.token);
  if (cached) return cached;

  const wallets = walletsToTrace(input);
  if (!wallets.length) return null;
  try {
    if (!(await allowShared("funding-min", NEW_TRACES_PER_MINUTE)) || !(await allowShared("funding-day", NEW_TRACES_PER_DAY, DAY * 1000))) return null;
  } catch {
    return null;
  }

  const ctx: Ctx = { deadline: Date.now() + budgetMs, stopped: false, busyHits: 0 };
  await pool(wallets, CONCURRENCY, async (w) => {
    try {
      w.funding = await traceWallet(ctx, w.address);
    } catch (err) {
      if (!(err instanceof OutOfTime)) console.error("[funding] trace failed:", err instanceof Error ? err.message : err);
    }
  });

  // Shared funders: check whether they are busy wallets (exchange or bot).
  const shared = groupByFunder(wallets);
  const busy = new Set<string>();
  const busyCtx: Ctx = { deadline: Math.max(ctx.deadline, Date.now()) + BUSY_CHECK_MS, stopped: ctx.stopped, busyHits: ctx.busyHits };
  await pool(shared, CONCURRENCY, async (g) => {
    try {
      if (await isBusyWallet(busyCtx, g.funder)) busy.add(g.funder);
    } catch {
      // Unknown: treated as a normal wallet, the safer reading for the buyer.
    }
  });

  const groups = groupByFunder(wallets, busy);
  const complete = wallets.every((w) => w.funding !== null);
  const nowS = Math.floor(Date.now() / 1000);
  const analysis: FundingAnalysis = { summary: summarize(wallets, groups, complete, nowS), wallets, groups, checkedAt: new Date().toISOString() };
  if (analysis.summary.traced === 0) return null;
  await writeJson(KEY.token(input.token), analysis, complete ? TTL.tokenComplete : TTL.tokenPartial);
  return analysis;
}
