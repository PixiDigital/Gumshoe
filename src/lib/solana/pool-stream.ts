import "server-only";
import { getPool, getPoolTrades } from "@/lib/coingecko/onchain";
import { kv } from "@/lib/kv";
import { rpc, RpcError } from "./rpc";

/**
 * Live swaps of one pool, straight from Solana.
 *
 * Every DEX keeps a pool's two tokens in two token accounts (vaults). A swap moves both
 * balances in opposite directions: the ratio of the two changes is the trade price, the size
 * of the quote change is the volume. Watching the vaults over the RPC WebSocket gives each
 * swap within about half a second, for any DEX, without decoding its program.
 */

export type VaultInfo = {
  baseVault: string;
  quoteVault: string;
  /** USD price of the quote token (SOL, USDC, ...), from CoinGecko. */
  quoteUsd: number;
  /** Last known USD price of the base token, used to drop impossible ticks. */
  refUsd: number;
};

export type StreamTick = { t: number; p: number; v: number; k: "buy" | "sell" };

type TokenBalance = { accountIndex: number; mint: string; owner?: string; uiTokenAmount: { uiAmount: number | null } };
type ParsedTx = {
  transaction: { message: { accountKeys: { pubkey: string }[] } };
  meta: { postTokenBalances?: TokenBalance[] } | null;
} | null;

const vaultCache = new Map<string, { at: number; info: VaultInfo | null }>();
const VAULT_TTL_MS = 10 * 60_000;

const num = (s: string | null | undefined) => {
  const n = s == null ? NaN : Number(s);
  return Number.isFinite(n) && n > 0 ? n : null;
};
const relAddress = (id: string | undefined) => (id ? id.replace(/^solana_/, "") : null);

/** What the server already knows about a pool from a CoinGecko list (saves CoinGecko calls). */
export type PoolHint = { baseMint: string; quoteMint: string; quoteUsd: number; refUsd: number };

/**
 * Finds the pool's two vaults from one of its recent transactions. Null when they cannot be found.
 * With a hint only the RPC is used; without one the pool details come from CoinGecko.
 * A pool's vaults never change, so found addresses are kept for a week in the shared store.
 */
export async function findVaults(pool: string, hint?: PoolHint | null): Promise<VaultInfo | null> {
  const hit = vaultCache.get(pool);
  // A pool without vaults is tried again after a minute (the RPC may just have been busy).
  if (hit && Date.now() - hit.at < (hit.info ? VAULT_TTL_MS : 60_000)) return withPrices(hit.info, hint);
  const info = await lookupVaults(pool, hint ?? null).catch((err) => {
    console.warn(`[stream] vaults of ${pool.slice(0, 6)}… not found:`, err instanceof Error ? err.message : err);
    return null;
  });
  if (vaultCache.size > 2000) vaultCache.clear();
  vaultCache.set(pool, { at: Date.now(), info });
  return info;
}

/** Fresh prices from the caller's hint on top of cached vault addresses. */
function withPrices(info: VaultInfo | null, hint?: PoolHint | null): VaultInfo | null {
  return info && hint ? { ...info, quoteUsd: hint.quoteUsd, refUsd: hint.refUsd } : info;
}

type StoredVaults = { baseVault: string; quoteVault: string };

async function lookupVaults(pool: string, hint: PoolHint | null): Promise<VaultInfo | null> {
  let h = hint;
  let fromTrades: string[] | null = null;
  if (!h) {
    const [poolRes, tradesRes] = await Promise.all([getPool(pool), getPoolTrades(pool)]);
    const attrs = poolRes?.data.attributes;
    const baseMint = relAddress(poolRes?.data.relationships?.base_token?.data?.id);
    const quoteMint = relAddress(poolRes?.data.relationships?.quote_token?.data?.id);
    const quoteUsd = num(attrs?.quote_token_price_usd);
    const refUsd = num(attrs?.base_token_price_usd);
    if (!baseMint || !quoteMint || !quoteUsd || !refUsd) return null;
    h = { baseMint, quoteMint, quoteUsd, refUsd };
    fromTrades = (tradesRes?.data ?? []).map((t) => t.attributes.tx_hash);
  }

  const stored = await kv.get(`vaults:${pool}`).catch(() => null);
  if (stored) {
    const v = JSON.parse(stored) as StoredVaults;
    return { ...v, quoteUsd: h.quoteUsd, refUsd: h.refUsd };
  }

  const sigs =
    fromTrades ??
    (await slowRpc<{ signature: string; err: unknown }[]>("getSignaturesForAddress", [pool, { limit: 100, commitment: "confirmed" }]))
      .filter((r) => !r.err)
      .map((r) => r.signature);

  // A few recent successful transactions (busy pools are full of failed bot attempts, skipped
  // above): the vaults appear in every swap.
  for (const sig of sigs.slice(0, 5)) {
    const tx = await slowRpc<ParsedTx>("getTransaction", [sig, { encoding: "jsonParsed", maxSupportedTransactionVersion: 1, commitment: "confirmed" }]);
    const balances = tx?.meta?.postTokenBalances;
    if (!tx || !balances?.length) continue;
    const keys = tx.transaction.message.accountKeys.map((k) => k.pubkey);
    const vaults = pickVaults(pool, h.baseMint, h.quoteMint, balances, keys);
    if (vaults) {
      await kv.set(`vaults:${pool}`, JSON.stringify(vaults), 7 * 86_400).catch(() => {});
      return { ...vaults, quoteUsd: h.quoteUsd, refUsd: h.refUsd };
    }
  }
  console.warn(`[stream] vaults of ${pool.slice(0, 6)}… not found in ${Math.min(sigs.length, 5)} transactions`);
  return null;
}

/**
 * RPC calls for vault lookups, at most about 5 per second for the whole server, with one retry
 * when the provider answers "rate limited". Free RPC plans allow about 10 calls per second.
 */
let slowQueue: Promise<unknown> = Promise.resolve();
function slowRpc<T>(method: string, params: unknown[]): Promise<T> {
  const run = async (): Promise<T> => {
    for (let attempt = 0; ; attempt++) {
      try {
        return await rpc<T>(method, params, { ttlS: 600 });
      } catch (err) {
        if (attempt >= 2 || !(err instanceof RpcError) || !/rate limited/.test(err.message)) throw err;
        await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
      }
    }
  };
  const result = slowQueue.then(run, run);
  // The next call starts 200 ms after this one ends.
  slowQueue = result.catch(() => {}).then(() => new Promise((r) => setTimeout(r, 200)));
  return result;
}

/**
 * The vaults are the base and quote token accounts with one common owner (the pool or its
 * authority). Prefer the pool itself as owner; otherwise the owner holding the most base tokens.
 */
function pickVaults(pool: string, baseMint: string, quoteMint: string, balances: TokenBalance[], keys: string[]) {
  const byOwner = new Map<string, { base?: { addr: string; amount: number }; quote?: { addr: string; amount: number } }>();
  for (const b of balances) {
    if (!b.owner || (b.mint !== baseMint && b.mint !== quoteMint)) continue;
    const addr = keys[b.accountIndex];
    if (!addr) continue;
    const entry = byOwner.get(b.owner) ?? {};
    const side = b.mint === baseMint ? "base" : "quote";
    const amount = b.uiTokenAmount.uiAmount ?? 0;
    if (!entry[side] || amount > entry[side].amount) entry[side] = { addr, amount };
    byOwner.set(b.owner, entry);
  }
  const pairs = [...byOwner.entries()].filter(([, e]) => e.base && e.quote);
  if (!pairs.length) return null;
  const own = pairs.find(([owner]) => owner === pool);
  const [, best] = own ?? pairs.sort((a, b) => (b[1].base?.amount ?? 0) - (a[1].base?.amount ?? 0))[0];
  return { baseVault: best.base!.addr, quoteVault: best.quote!.addr };
}

type Balances = { base: number; quote: number };

/** Current balances of the vaults of many pools (one RPC call per 50 pools). */
export async function vaultBalances(list: VaultInfo[]): Promise<(Balances | null)[]> {
  type Acc = { data?: { parsed?: { info?: { tokenAmount?: { uiAmount: number | null } } } } } | null;
  const out: (Balances | null)[] = [];
  for (let i = 0; i < list.length; i += 50) {
    const chunk = list.slice(i, i + 50);
    const keys = chunk.flatMap((v) => [v.baseVault, v.quoteVault]);
    const r = await slowRpc<{ value: Acc[] }>("getMultipleAccounts", [keys, { encoding: "jsonParsed", commitment: "processed" }]).catch(() => null);
    chunk.forEach((_, j) => {
      const base = r?.value[2 * j]?.data?.parsed?.info?.tokenAmount?.uiAmount;
      const quote = r?.value[2 * j + 1]?.data?.parsed?.info?.tokenAmount?.uiAmount;
      out.push(typeof base === "number" && typeof quote === "number" ? { base, quote } : null);
    });
  }
  return out;
}

/** WebSocket address of the configured RPC (same host and key, ws scheme). */
export function rpcWsUrl(): string {
  const http = process.env.SOLANA_RPC_URL?.trim() || "https://api.mainnet-beta.solana.com";
  return http.replace(/^http/, "ws");
}

type VaultUpdate = {
  id?: number;
  result?: number;
  params?: { subscription: number; result: { context: { slot: number }; value: { data?: { parsed?: { info?: { tokenAmount?: { uiAmount: number | null } } } } } } };
};

export type WatchedPool = { pool: string; vaults: VaultInfo; initial: Balances | null };

/** Pairs the two vault updates of a swap and turns them into a tick. One per pool. */
function tickTracker(v: VaultInfo, initial: Balances | null, emit: (t: StreamTick) => void) {
  const last: { base: number | null; quote: number | null } = { base: initial?.base ?? null, quote: initial?.quote ?? null };
  const pending: { base: number | null; quote: number | null; slot: number } = { base: null, quote: null, slot: 0 };
  let ref = v.refUsd;
  let timer: ReturnType<typeof setTimeout> | null = null;

  const flush = () => {
    if (timer) clearTimeout(timer);
    timer = null;
    const nb = pending.base ?? last.base;
    const nq = pending.quote ?? last.quote;
    pending.base = pending.quote = null;
    if (nb === null || nq === null) return;
    if (last.base !== null && last.quote !== null) {
      const db = nb - last.base;
      const dq = nq - last.quote;
      // A swap moves the two balances in opposite directions; deposits and withdrawals do not.
      if (db !== 0 && dq !== 0 && Math.sign(db) !== Math.sign(dq)) {
        const p = (Math.abs(dq) / Math.abs(db)) * v.quoteUsd;
        // Several swaps in one slot can net out to a meaningless ratio: drop ticks far from the last price.
        if (p > ref * 0.7 && p < ref * 1.3) {
          ref = p;
          emit({ t: Date.now(), p, v: Math.abs(dq) * v.quoteUsd, k: db < 0 ? "buy" : "sell" });
        }
      }
    }
    last.base = nb;
    last.quote = nq;
  };

  return {
    update(side: "base" | "quote", amount: number, slot: number) {
      // Both vault updates of one swap arrive in the same slot: pair them, then compute the tick.
      if (pending.slot !== slot && (pending.base !== null || pending.quote !== null)) flush();
      pending.slot = slot;
      pending[side] = amount;
      if (pending.base !== null && pending.quote !== null) flush();
      else if (!timer) timer = setTimeout(flush, 400);
    },
    stop() {
      if (timer) clearTimeout(timer);
    },
  };
}

/**
 * Watches pool vaults over one WebSocket and calls `onTick` for each swap. Pools can be added
 * while it runs. `onClose` is called once when the connection ends.
 */
export function watchPools(onTick: (pool: string, t: StreamTick) => void, onClose: () => void) {
  const ws = new WebSocket(rpcWsUrl());
  const trackers: ReturnType<typeof tickTracker>[] = [];
  // Request id -> (tracker, side); subscription id -> the same.
  const requests = new Map<number, { i: number; side: "base" | "quote" }>();
  const subs = new Map<number, { i: number; side: "base" | "quote" }>();
  const waiting: WatchedPool[] = [];
  let nextId = 1;
  let isOpen = false;
  let closed = false;

  const subscribe = (w: WatchedPool) => {
    const i = trackers.push(tickTracker(w.vaults, w.initial, (t) => onTick(w.pool, t))) - 1;
    for (const side of ["base", "quote"] as const) {
      const id = nextId++;
      requests.set(id, { i, side });
      const addr = side === "base" ? w.vaults.baseVault : w.vaults.quoteVault;
      ws.send(JSON.stringify({ jsonrpc: "2.0", id, method: "accountSubscribe", params: [addr, { encoding: "jsonParsed", commitment: "processed" }] }));
    }
  };

  ws.addEventListener("open", () => {
    isOpen = true;
    waiting.splice(0).forEach(subscribe);
  });
  ws.addEventListener("message", (ev) => {
    let msg: VaultUpdate;
    try {
      msg = JSON.parse(String(ev.data));
    } catch {
      return;
    }
    if (msg.id && typeof msg.result === "number") {
      const r = requests.get(msg.id);
      if (r) subs.set(msg.result, r);
      return;
    }
    const target = msg.params ? subs.get(msg.params.subscription) : undefined;
    if (!target || !msg.params) return;
    const amount = msg.params.result.value.data?.parsed?.info?.tokenAmount?.uiAmount;
    if (typeof amount === "number") trackers[target.i].update(target.side, amount, msg.params.result.context.slot);
  });
  const end = () => {
    if (closed) return;
    closed = true;
    trackers.forEach((t) => t.stop());
    onClose();
  };
  ws.addEventListener("close", end);
  ws.addEventListener("error", () => {
    console.error("[stream] RPC WebSocket error");
    end();
  });

  return {
    add(w: WatchedPool) {
      if (closed) return;
      if (isOpen) subscribe(w);
      else waiting.push(w);
    },
    stop() {
      closed = true;
      trackers.forEach((t) => t.stop());
      try {
        ws.close();
      } catch {
        /* already closed */
      }
    },
  };
}
