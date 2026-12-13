import "server-only";
import { kv } from "@/lib/kv";
import { evmLabelFor, type Label } from "./labels";
import type { Amount, Flow } from "./parse";

/**
 * Following money after it leaves Solana through a bridge.
 *
 * 1. Where did each bridge transfer land? Mayan publishes every order (destination chain,
 *    address, amount, payout transaction) on its public explorer API. Relay shows requests only
 *    with an API key (RELAY_API_KEY, optional). Without it, a Relay deposit is matched to a Relay
 *    payout on the other chain that went to a wallet we already know, by time.
 * 2. What happened there? EVM chains are read from Blockscout's public API (no key): normal and
 *    internal transfers and token transfers, followed hop by hop like on Solana.
 *
 * Zero-value transfers and transfers of unknown tokens are left out and counted: scammers send
 * them from look-alike addresses ("address poisoning") so people copy the wrong address.
 */

export type ChainKey = "ethereum" | "optimism" | "base" | "arbitrum" | "polygon" | "bsc" | "avalanche";

export const CHAINS: Record<ChainKey, { name: string; native: string; explorer: string; api: string | null }> = {
  ethereum: { name: "Ethereum", native: "ETH", explorer: "https://etherscan.io", api: "https://eth.blockscout.com/api/v2" },
  optimism: { name: "Optimism", native: "ETH", explorer: "https://optimistic.etherscan.io", api: "https://explorer.optimism.io/api/v2" },
  base: { name: "Base", native: "ETH", explorer: "https://basescan.org", api: null },
  arbitrum: { name: "Arbitrum", native: "ETH", explorer: "https://arbiscan.io", api: null },
  polygon: { name: "Polygon", native: "POL", explorer: "https://polygonscan.com", api: null },
  bsc: { name: "BNB Chain", native: "BNB", explorer: "https://bscscan.com", api: null },
  avalanche: { name: "Avalanche", native: "AVAX", explorer: "https://snowtrace.io", api: null },
};

/** Wormhole chain IDs, which Mayan uses. */
const WORMHOLE_CHAIN: Record<string, ChainKey> = { "2": "ethereum", "4": "bsc", "5": "polygon", "6": "avalanche", "23": "arbitrum", "24": "optimism", "30": "base" };
const EVM_CHAIN_ID: Record<number, ChainKey> = { 1: "ethereum", 10: "optimism", 8453: "base", 42161: "arbitrum", 137: "polygon", 56: "bsc", 43114: "avalanche" };

/** Real tokens on Ethereum by contract (lowercase). Anything else must be priced and widely held. */
const TRUSTED_TOKENS: Partial<Record<ChainKey, Set<string>>> = {
  ethereum: new Set([
    "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48", // USDC
    "0xdac17f958d2ee523a2206206994597c13d831ec7", // USDT
    "0x6b175474e89094c44da98b954eedeac495271d0f", // DAI
    "0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2", // WETH
    "0x2260fac5e5542a773aa44fbcfedf7c193bc2c599", // WBTC
  ]),
};

const EVM_DEPTH = 3;
const EVM_BRANCHES = 4;
const MAX_CHILDREN = 8;
const MAX_MOVES = 60;
const BUSY_COUNTERPARTIES = 25;
const MAX_BRIDGE_LOOKUPS = 40;
const DUST_NATIVE = 0.001;
/** A Relay payout counts as the fill of a deposit if it lands this soon after it. */
const MATCH_WINDOW_S = 30 * 60;

export type EvmStatus = "exchange" | "mixer" | "bridge" | "service" | "scam" | "holding" | "moved" | "busy" | "not_traced";

export interface BridgeHop {
  signature: string;
  time: number | null;
  bridge: string;
  sent: Amount[];
  sentUsd: number;
  /** bridge_record: the bridge's own data; time_match: a payout of that bridge to a known wallet right after; unknown. */
  how: "bridge_record" | "time_match" | "unknown";
  chain: ChainKey | null;
  address: string | null;
  received: { symbol: string; amount: number } | null;
  fillTx: string | null;
  trackUrl: string | null;
}

export interface EvmMove {
  hash: string;
  time: number | null;
  dir: "in" | "out";
  counterparty: string;
  label: Label | null;
  name: string | null;
  symbol: string;
  amount: number;
  usd: number;
}

export interface EvmNode {
  chain: ChainKey;
  address: string;
  label: Label | null;
  /** Verified contract name from Blockscout, if it is a contract. */
  name: string | null;
  depth: number;
  received: { symbol: string; amount: number }[];
  usd: number;
  status: EvmStatus;
  balance: { native: number; usd: number; tokens: { symbol: string; amount: number; usd: number }[] } | null;
  sentOnUsd: number;
  children: EvmNode[];
  otherCount: number;
  otherUsd: number;
  /** Zero-value transfers and fake-token transfers left out (address poisoning and spam). */
  ignored: number;
  /** Only for wallets a bridge paid out to: their moves, newest first. */
  moves: EvmMove[];
  hasMore: boolean;
  newestHash: string | null;
}

export interface CrossChain {
  hops: BridgeHop[];
  wallets: EvmNode[];
  relayKey: boolean;
  partial: boolean;
  prices: Partial<Record<ChainKey, number>>;
}

class OutOfTime extends Error {}
type Ctx = { deadline: number; partial: boolean };

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function getJson<T>(ctx: Ctx, url: string, headers: Record<string, string> = {}): Promise<T | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const left = ctx.deadline - Date.now();
    if (left < 500) throw new OutOfTime();
    try {
      const res = await fetch(url, { headers: { accept: "application/json", ...headers }, signal: AbortSignal.timeout(Math.min(left, 8_000)), cache: "no-store" });
      if (res.status === 429) {
        await pause(900);
        continue;
      }
      if (!res.ok) return null;
      return (await res.json()) as T;
    } catch (err) {
      if (err instanceof OutOfTime) throw err;
      if (Date.now() >= ctx.deadline - 500) throw new OutOfTime();
      return null;
    }
  }
  return null;
}

async function cached<T>(key: string, ttlS: number, load: () => Promise<T | null>): Promise<T | null> {
  try {
    const raw = await kv.get(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    /* cache miss */
  }
  const value = await load();
  if (value !== null) {
    try {
      await kv.set(key, JSON.stringify(value), ttlS);
    } catch {
      /* not cached */
    }
  }
  return value;
}

// ---------- Blockscout ----------

type BsAddr = { hash: string; name?: string | null; is_contract?: boolean | null } | null;
type BsInfo = { hash: string; name: string | null; is_contract: boolean; coin_balance: string | null };
type BsTx = { hash: string; timestamp: string; status: string | null; value: string; from: BsAddr; to: BsAddr };
type BsInternal = { transaction_hash: string; timestamp: string; value: string; success?: boolean; from: BsAddr; to: BsAddr };
type BsToken = { address_hash?: string; address?: string; symbol: string | null; exchange_rate: string | null; holders_count?: string | null; holders?: string | null };
type BsTokenTransfer = { transaction_hash: string; timestamp: string; from: BsAddr; to: BsAddr; token: BsToken; total: { value?: string | null; decimals?: string | null } | null };
type BsTokenBalance = { token: BsToken & { decimals?: string | null }; value: string };
type Page<T> = { items: T[]; next_page_params: unknown };

interface Bundle {
  info: BsInfo | null;
  txs: BsTx[];
  internals: BsInternal[];
  tokens: BsTokenTransfer[];
  balances: BsTokenBalance[];
  hasMore: boolean;
}

async function readAddress(ctx: Ctx, chain: ChainKey, address: string, fresh = false): Promise<Bundle | null> {
  const api = CHAINS[chain].api;
  if (!api) return null;
  const load = async (): Promise<Bundle | null> => {
    const [info, txs, internals, tokens, balances] = await Promise.all([
      getJson<BsInfo>(ctx, `${api}/addresses/${address}`),
      getJson<Page<BsTx>>(ctx, `${api}/addresses/${address}/transactions`),
      getJson<Page<BsInternal>>(ctx, `${api}/addresses/${address}/internal-transactions`),
      getJson<Page<BsTokenTransfer>>(ctx, `${api}/addresses/${address}/token-transfers?type=ERC-20`),
      getJson<BsTokenBalance[]>(ctx, `${api}/addresses/${address}/token-balances`),
    ]);
    if (!info && !txs) return null;
    return {
      info,
      txs: txs?.items ?? [],
      internals: internals?.items ?? [],
      tokens: tokens?.items ?? [],
      balances: Array.isArray(balances) ? balances : [],
      hasMore: Boolean(txs?.next_page_params || internals?.next_page_params),
    };
  };
  if (fresh) return load();
  return cached(`trace:evm:v1:${chain}:${address.toLowerCase()}`, 120, load);
}

async function nativePrice(ctx: Ctx, chain: ChainKey): Promise<number | null> {
  const api = CHAINS[chain].api;
  if (!api) return null;
  const stats = await cached(`trace:evmprice:v1:${chain}`, 300, () => getJson<{ coin_price: string | null }>(ctx, `${api}/stats`));
  const p = Number(stats?.coin_price);
  return Number.isFinite(p) && p > 0 ? p : null;
}

const time = (iso: string): number | null => {
  const t = Date.parse(iso);
  return Number.isFinite(t) ? Math.floor(t / 1000) : null;
};
const wei = (v: string | null | undefined, decimals = 18): number => {
  if (!v) return 0;
  try {
    const big = BigInt(v);
    const unit = BigInt(10) ** BigInt(decimals);
    return Number(big / unit) + Number(big % unit) / Number(unit);
  } catch {
    return 0;
  }
};
const lower = (a: BsAddr) => a?.hash?.toLowerCase() ?? "";

function trustedToken(chain: ChainKey, token: BsToken): boolean {
  const addr = (token.address_hash ?? token.address ?? "").toLowerCase();
  if (TRUSTED_TOKENS[chain]?.has(addr)) return true;
  const holders = Number(token.holders_count ?? token.holders ?? 0);
  return Boolean(token.exchange_rate) && holders >= 5_000;
}

/** Real moves of one address, newest first, plus a count of the spam left out. */
function movesOf(chain: ChainKey, address: string, b: Bundle, price: number | null): { moves: EvmMove[]; ignored: number } {
  const me = address.toLowerCase();
  const native = CHAINS[chain].native;
  const moves: EvmMove[] = [];
  let ignored = 0;
  const add = (hash: string, ts: string, from: BsAddr, to: BsAddr, symbol: string, amount: number, usd: number) => {
    const out = lower(from) === me;
    const other = out ? to : from;
    if (!other?.hash) return;
    moves.push({ hash, time: time(ts), dir: out ? "out" : "in", counterparty: other.hash, label: evmLabelFor(other.hash, chain), name: other.name ?? null, symbol, amount, usd });
  };
  for (const t of b.txs) {
    if (t.status && t.status !== "ok") continue;
    const v = wei(t.value);
    const incoming = lower(t.to) === me && lower(t.from) !== me;
    // Zero or dust payments in are how address poisoning works: left out, counted.
    if (incoming && v < DUST_NATIVE) ignored++;
    else if (v > 0) add(t.hash, t.timestamp, t.from, t.to, native, v, v * (price ?? 0));
  }
  for (const t of b.internals) {
    if (t.success === false) continue;
    const v = wei(t.value);
    if (v > 0 && (lower(t.to) === me || lower(t.from) === me)) add(t.transaction_hash, t.timestamp, t.from, t.to, native, v, v * (price ?? 0));
  }
  for (const t of b.tokens) {
    if (!trustedToken(chain, t.token)) {
      ignored++;
      continue;
    }
    const amount = wei(t.total?.value, Number(t.total?.decimals ?? 18));
    if (amount <= 0) continue;
    add(t.transaction_hash, t.timestamp, t.from, t.to, t.token.symbol ?? "token", amount, amount * Number(t.token.exchange_rate ?? 0));
  }
  moves.sort((a, b2) => (b2.time ?? 0) - (a.time ?? 0));
  return { moves, ignored };
}

function terminal(label: Label | null): EvmStatus | null {
  if (!label) return null;
  if (label.kind === "exchange") return "exchange";
  if (label.kind === "mixer") return "mixer";
  if (label.kind === "bridge") return "bridge";
  if (label.kind === "scam") return "scam";
  return "service";
}

function leaf(chain: ChainKey, address: string, depth: number, received: { symbol: string; amount: number }[], usd: number, name: string | null = null): EvmNode {
  const label = evmLabelFor(address, chain);
  return {
    chain,
    address,
    label,
    name,
    depth,
    received,
    usd,
    status: terminal(label) ?? (name ? "service" : "not_traced"),
    balance: null,
    sentOnUsd: 0,
    children: [],
    otherCount: 0,
    otherUsd: 0,
    ignored: 0,
    moves: [],
    hasMore: false,
    newestHash: null,
  };
}

async function expandEvm(ctx: Ctx, node: EvmNode, price: number | null, seen: Set<string>, inflows?: EvmMove[]): Promise<void> {
  if (node.label || !CHAINS[node.chain].api) return;
  let b: Bundle | null;
  try {
    b = await readAddress(ctx, node.chain, node.address);
  } catch (err) {
    if (err instanceof OutOfTime) ctx.partial = true;
    else throw err;
    return;
  }
  if (!b) return;
  node.name = b.info?.name ?? null;
  node.hasMore = b.hasMore;
  node.newestHash = b.txs[0]?.hash ?? null;
  const nativeBal = wei(b.info?.coin_balance);
  const tokens = b.balances
    .filter((t) => trustedToken(node.chain, t.token))
    .map((t) => {
      const amount = wei(t.value, Number(t.token.decimals ?? 18));
      return { symbol: t.token.symbol ?? "token", amount, usd: amount * Number(t.token.exchange_rate ?? 0) };
    })
    .filter((t) => t.amount > 0)
    .sort((a, c) => c.usd - a.usd)
    .slice(0, 6);
  node.balance = { native: nativeBal, usd: nativeBal * (price ?? 0) + tokens.reduce((s, t) => s + t.usd, 0), tokens };

  const { moves, ignored } = movesOf(node.chain, node.address, b, price);
  node.ignored = ignored;
  if (node.depth === 0) node.moves = moves.slice(0, MAX_MOVES);
  if (inflows) inflows.push(...moves.filter((m) => m.dir === "in"));

  if (b.info?.is_contract) {
    node.status = "service";
    return;
  }
  const outs = new Map<string, { symbol: Map<string, number>; usd: number; name: string | null; first: number }>();
  for (const m of moves) {
    if (m.dir !== "out" || m.counterparty.toLowerCase() === node.address.toLowerCase()) continue;
    const key = m.counterparty.toLowerCase();
    const o = outs.get(key) ?? { symbol: new Map(), usd: 0, name: m.name, first: m.time ?? 0 };
    o.symbol.set(m.symbol, (o.symbol.get(m.symbol) ?? 0) + m.amount);
    o.usd += m.usd;
    o.first = Math.min(o.first, m.time ?? o.first);
    outs.set(key, o);
  }
  if (!outs.size) {
    node.status = "holding";
    return;
  }
  if (outs.size > BUSY_COUNTERPARTIES) {
    node.status = "busy";
    return;
  }
  node.status = "moved";
  const ranked = [...outs.entries()]
    .map(([addr, o]) => ({ addr: moves.find((m) => m.counterparty.toLowerCase() === addr)?.counterparty ?? addr, o }))
    .sort((a, c) => c.o.usd - a.o.usd);
  node.sentOnUsd = ranked.reduce((s, r) => s + r.o.usd, 0);
  const shown = ranked.slice(0, MAX_CHILDREN);
  node.otherCount = ranked.length - shown.length;
  node.otherUsd = ranked.slice(MAX_CHILDREN).reduce((s, r) => s + r.o.usd, 0);
  node.children = shown.map((r) =>
    leaf(node.chain, r.addr, node.depth + 1, [...r.o.symbol.entries()].map(([symbol, amount]) => ({ symbol, amount })), r.o.usd, r.o.name),
  );
  if (node.depth + 1 > EVM_DEPTH) return;
  const follow = node.children.filter((c) => !c.label && !seen.has(c.address.toLowerCase())).slice(0, EVM_BRANCHES);
  for (const c of follow) seen.add(c.address.toLowerCase());
  for (const c of follow) {
    if (Date.now() > ctx.deadline - 1_000) {
      ctx.partial = true;
      break;
    }
    await expandEvm(ctx, c, price, seen);
  }
}

// ---------- Bridges ----------

type MayanSwap = { destChain: string; destAddress: string; toAmount: string | null; toTokenSymbol: string | null; fulfillTxHash: string | null; redeemTxHash: string | null; status: string };
type RelayRequests = {
  requests?: { recipient?: string; data?: { outTxs?: { txHash?: string; chainId?: number }[] } }[];
};

async function mayanLookup(ctx: Ctx, signature: string): Promise<Partial<BridgeHop> | null> {
  const swap = await cached(`trace:mayan:v1:${signature}`, 30 * 86_400, () => getJson<MayanSwap>(ctx, `https://explorer-api.mayan.finance/v3/swap/trx/${signature}`));
  if (!swap?.destAddress) return null;
  const chain = WORMHOLE_CHAIN[swap.destChain] ?? null;
  const amount = Number(swap.toAmount);
  return {
    how: "bridge_record",
    chain,
    address: swap.destAddress,
    received: Number.isFinite(amount) && swap.toTokenSymbol ? { symbol: swap.toTokenSymbol, amount } : null,
    fillTx: swap.fulfillTxHash ?? null,
  };
}

async function relayLookup(ctx: Ctx, signature: string, key: string): Promise<Partial<BridgeHop> | null> {
  const r = await cached(`trace:relay:v1:${signature}`, 30 * 86_400, () =>
    getJson<RelayRequests>(ctx, `https://api.relay.link/published-requests?depositTxHash=${signature}`, { "x-api-key": key }),
  );
  const req = r?.requests?.[0];
  const out = req?.data?.outTxs?.[0];
  if (!req?.recipient) return null;
  return { how: "bridge_record", chain: (out?.chainId && EVM_CHAIN_ID[out.chainId]) || null, address: req.recipient, fillTx: out?.txHash ?? null };
}

function trackUrl(bridge: string, signature: string): string | null {
  if (bridge.startsWith("Relay")) return `https://relay.link/transaction/${signature}`;
  if (bridge === "Mayan") return `https://explorer.mayan.finance/swap/${signature}`;
  if (bridge === "Wormhole") return `https://wormholescan.io/#/tx/${signature}`;
  return null;
}

async function pool<T>(items: T[], size: number, fn: (t: T) => Promise<void>): Promise<void> {
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(size, items.length) }, async () => {
      while (i < items.length) await fn(items[i++]);
    }),
  );
}

/**
 * Where the money that left Solana went. `bridgeFlows` are the traced wallet's bridge deposits,
 * `bridgeOf` names the bridge of a flow, `usdOf` values what was sent.
 */
export async function followBridges(
  bridgeFlows: Flow[],
  bridgeOf: (f: Flow) => string,
  usdOf: (a: Amount[]) => number,
  budgetMs: number,
): Promise<CrossChain | null> {
  if (!bridgeFlows.length) return null;
  const ctx: Ctx = { deadline: Date.now() + budgetMs, partial: false };
  const relayKey = process.env.RELAY_API_KEY?.trim() || "";

  const hops: BridgeHop[] = bridgeFlows.map((f) => {
    const bridge = bridgeOf(f);
    return { signature: f.signature, time: f.time, bridge, sent: f.sent, sentUsd: usdOf(f.sent), how: "unknown", chain: null, address: null, received: null, fillTx: null, trackUrl: trackUrl(bridge, f.signature) };
  });

  try {
    await pool(hops.slice(0, MAX_BRIDGE_LOOKUPS), 3, async (h) => {
      const found = h.bridge === "Mayan" ? await mayanLookup(ctx, h.signature) : h.bridge.startsWith("Relay") && relayKey ? await relayLookup(ctx, h.signature, relayKey) : null;
      if (found) Object.assign(h, found);
    });
  } catch (err) {
    if (!(err instanceof OutOfTime)) throw err;
    ctx.partial = true;
  }
  if (hops.length > MAX_BRIDGE_LOOKUPS) ctx.partial = true;

  const prices: Partial<Record<ChainKey, number>> = {};
  const wallets = new Map<string, EvmNode>();
  const inflows = new Map<string, EvmMove[]>();
  const seen = new Set<string>();
  const startWallets = () => {
    for (const h of hops) {
      if (!h.address || !h.chain) continue;
      const key = `${h.chain}:${h.address.toLowerCase()}`;
      if (!wallets.has(key)) {
        wallets.set(key, leaf(h.chain, h.address, 0, [], 0));
        seen.add(h.address.toLowerCase());
      }
    }
  };
  startWallets();

  try {
    for (const w of wallets.values()) {
      if (prices[w.chain] === undefined) prices[w.chain] = (await nativePrice(ctx, w.chain)) ?? 0;
      const list: EvmMove[] = [];
      inflows.set(`${w.chain}:${w.address.toLowerCase()}`, list);
      await expandEvm(ctx, w, prices[w.chain] ?? null, seen, list);
    }
  } catch (err) {
    if (!(err instanceof OutOfTime)) throw err;
    ctx.partial = true;
  }

  // Relay deposits without a record: a Relay payout to a wallet we already follow, soon after.
  const used = new Set<string>();
  for (const h of [...hops].sort((a, b) => (a.time ?? 0) - (b.time ?? 0))) {
    if (h.how !== "unknown" || !h.bridge.startsWith("Relay") || h.time === null) continue;
    let best: { key: string; m: EvmMove } | null = null;
    for (const [key, list] of inflows) {
      for (const m of list) {
        if (m.label?.name.startsWith("Relay") !== true || m.time === null || used.has(`${m.hash}:${m.amount}`)) continue;
        if (m.time < h.time - 60 || m.time > h.time + MATCH_WINDOW_S) continue;
        if (!best || m.time < (best.m.time ?? 0)) best = { key, m };
      }
    }
    if (!best) continue;
    used.add(`${best.m.hash}:${best.m.amount}`);
    const [chain, address] = [best.key.split(":")[0] as ChainKey, wallets.get(best.key)!.address];
    Object.assign(h, { how: "time_match", chain, address, received: { symbol: best.m.symbol, amount: best.m.amount }, fillTx: best.m.hash });
  }

  // What each start wallet got from the bridges.
  for (const w of wallets.values()) {
    const got = new Map<string, number>();
    for (const h of hops) {
      if (h.address?.toLowerCase() !== w.address.toLowerCase() || h.chain !== w.chain || !h.received) continue;
      got.set(h.received.symbol, (got.get(h.received.symbol) ?? 0) + h.received.amount);
    }
    w.received = [...got.entries()].map(([symbol, amount]) => ({ symbol, amount }));
    w.usd = w.received.reduce((s, r) => s + (r.symbol === CHAINS[w.chain].native ? r.amount * (prices[w.chain] ?? 0) : 0), 0);
  }

  return { hops, wallets: [...wallets.values()].sort((a, b) => b.usd - a.usd), relayKey: Boolean(relayKey), partial: ctx.partial, prices };
}

/** New moves of an EVM wallet after a known transaction, for live tracking. */
export async function liveEvmMoves(chain: ChainKey, address: string, after: string | null): Promise<{ moves: EvmMove[]; newest: string | null }> {
  const ctx: Ctx = { deadline: Date.now() + 9_000, partial: false };
  const b = await readAddress(ctx, chain, address, true);
  if (!b) return { moves: [], newest: after };
  const price = await nativePrice(ctx, chain);
  const { moves } = movesOf(chain, address, b, price);
  const newest = b.txs[0]?.hash ?? after;
  if (!after) return { moves: [], newest };
  const idx = moves.findIndex((m) => m.hash === after);
  const fresh = idx === -1 ? moves.filter((m) => (m.time ?? 0) > (moves.find((x) => x.hash === after)?.time ?? Number.MAX_SAFE_INTEGER)) : moves.slice(0, idx);
  return { moves: fresh.slice(0, 20), newest };
}

export function isEvmAddress(a: string): boolean {
  return /^0x[0-9a-fA-F]{40}$/.test(a);
}

export function isChainKey(c: string): c is ChainKey {
  return c in CHAINS;
}
