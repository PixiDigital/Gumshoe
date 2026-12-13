import "server-only";
import { getTokensMulti, type MultiTokenItem } from "@/lib/coingecko/onchain";
import { firstFunder } from "@/lib/funding";
import { kv } from "@/lib/kv";
import { LAMPORTS_PER_SOL, WSOL_MINT } from "@/lib/solana/holdings";
import { getSolBalanceLamports, getWalletTokens, rpc, RpcBusyError } from "@/lib/solana/rpc";
import { followBridges, type CrossChain } from "./crosschain";
import { labelFor, type Label } from "./labels";
import { flowFor, recipientsOf, summarizeTx, totals, usdOf, SOL, type Amount, type Flow, type RawTransaction, type TxSummary } from "./parse";

/**
 * Money trace: everything a wallet (or the signer of one transaction) did, and where the money
 * it sent went next, hop by hop, until it reaches an exchange, a bridge, or a wallet that
 * still holds it.
 *
 * Read-only public chain data through our own RPC. Every trace has a time budget and caps on
 * transactions and hops; transaction summaries never change, so they are cached for a long time.
 */

/** Free for everyone for now: the full trace, with caps that keep one trace under a minute. */
export const TRACE_LIMITS = { txs: 300, depth: 3, branches: 6, hopTxs: 80, budgetMs: 34_000 } as const;
type Limits = typeof TRACE_LIMITS;

const CONCURRENCY = 3;
/** Rate-limit answers we accept (each followed by a pause) before the trace stops for now. */
const MAX_BUSY_HITS = 12;
const MAX_CHILDREN = 12;
const MAX_TIMELINE = 150;
const DAY = 86_400;
/** SOL-only transfers below this are dust (often spam or tests), left out of the tree. */
const DUST_SOL = 0.05;

function isDust(amounts: Amount[]): boolean {
  return amounts.every((a) => a.asset === SOL && a.amount < DUST_SOL);
}

/** Share of a wallet's outgoing value that must go to one exchange to call it a deposit address. */
const DEPOSIT_SHARE = 0.7;
const KEY = {
  tx: (sig: string) => `trace:tx:v1:${sig}`,
  result: (target: string) => `trace:res:v3:${target}`,
};

export type AssetInfo = { symbol: string; name: string; priceUsd: number | null; image: string | null };

export type NodeStatus =
  | "exchange" // money reached a known exchange wallet
  | "deposit" // a wallet that passed most of it on to one exchange: likely a customer deposit address
  | "bridge" // money left Solana through a bridge
  | "service" // a DEX, lending or other protocol account
  | "holding" // no moves out after it got the money: still there
  | "moved" // sent it on, see children
  | "busy" // too many transactions to follow (often a bot or a service)
  | "not_traced"; // past the hop limit or out of time

export interface TraceNode {
  address: string;
  label: Label | null;
  depth: number;
  /** What this wallet got from the wallet above it. */
  received: Amount[];
  usd: number;
  status: NodeStatus;
  /** For "deposit": the exchange the money went on to. */
  depositOf: string | null;
  /** Value this wallet sent on (all recipients). */
  sentOnUsd: number;
  children: TraceNode[];
  /** Recipients left out of `children` because they were small. */
  otherCount: number;
  otherUsd: number;
}

export interface FlowView {
  signature: string;
  time: number | null;
  kind: Flow["kind"];
  sent: Amount[];
  received: Amount[];
  counterparty: string | null;
  counterpartyLabel: Label | null;
  via: string[];
  flashLoan: boolean;
  usd: number;
}

export interface Destination {
  address: string;
  label: Label | null;
  status: NodeStatus;
  depositOf: string | null;
  depth: number;
  amounts: Amount[];
  usd: number;
}

export interface IncidentView {
  signature: string;
  time: number | null;
  signer: string | null;
  flashLoan: boolean;
  programs: { address: string; label: Label | null }[];
  /** Balance changes in the transaction, biggest value first. */
  changes: { owner: string; label: Label | null; asset: string; amount: number; usd: number }[];
}

export interface TraceResult {
  target: string;
  kind: "wallet" | "transaction";
  root: string;
  rootLabel: Label | null;
  limits: Limits;
  checkedAt: string;
  partial: boolean;
  incident: IncidentView | null;
  activity: { scanned: number; hasMore: boolean; firstTime: number | null; lastTime: number | null; flashLoans: number };
  totals: { sentUsd: number; receivedUsd: number; bridgedUsd: number; toExchangesUsd: number };
  funder: { address: string; label: Label | null; sol: number | null; time: number | null; signature: string | null } | null;
  balance: { sol: number; usd: number; tokens: { asset: string; amount: number; usd: number }[] } | null;
  timeline: FlowView[];
  tree: TraceNode;
  destinations: Destination[];
  assets: Record<string, AssetInfo>;
  newestSignature: string | null;
  /** Where money that left Solana through a bridge went on other chains. */
  crossChain: CrossChain | null;
}

class OutOfTime extends Error {}

type Ctx = { deadline: number; busyHits: number; stopped: boolean };

type SigInfo = { signature: string; blockTime?: number | null; err?: unknown };

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function call<T>(ctx: Ctx, method: string, params: unknown[]): Promise<T> {
  for (;;) {
    const left = ctx.deadline - Date.now();
    if (ctx.stopped || left < 400) throw new OutOfTime();
    try {
      return await rpc<T>(method, params, { timeoutMs: Math.min(left, 10_000) });
    } catch (err) {
      if (!(err instanceof RpcBusyError)) throw err;
      ctx.busyHits++;
      if (ctx.busyHits >= MAX_BUSY_HITS) {
        ctx.stopped = true;
        throw new OutOfTime();
      }
      await pause(Math.min(500 * ctx.busyHits, 2_500));
    }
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

async function writeJson(key: string, value: unknown, ttlS: number): Promise<void> {
  try {
    await kv.set(key, JSON.stringify(value), ttlS);
  } catch (err) {
    console.error("[trace] cache write failed", err instanceof Error ? err.message : err);
  }
}

async function txSummary(ctx: Ctx, signature: string): Promise<TxSummary | null> {
  const cached = await readJson<TxSummary>(KEY.tx(signature));
  if (cached) return cached;
  const cfg = { encoding: "jsonParsed", commitment: "confirmed", maxSupportedTransactionVersion: 1 };
  let tx: RawTransaction | null;
  try {
    tx = await call<RawTransaction | null>(ctx, "getTransaction", [signature, cfg]);
  } catch (err) {
    if (err instanceof OutOfTime) throw err;
    // Providers that do not know transaction version 1 yet.
    tx = await call<RawTransaction | null>(ctx, "getTransaction", [signature, { ...cfg, maxSupportedTransactionVersion: 0 }]);
  }
  const s = summarizeTx(tx, signature);
  if (s) await writeJson(KEY.tx(signature), s, 30 * DAY);
  return s;
}

async function signatures(ctx: Ctx, address: string, limit: number, until?: string): Promise<SigInfo[]> {
  return call<SigInfo[]>(ctx, "getSignaturesForAddress", [address, { limit, commitment: "confirmed", ...(until ? { until } : {}) }]);
}

async function pool<T>(items: T[], size: number, fn: (item: T) => Promise<void>): Promise<void> {
  let next = 0;
  const worker = async () => {
    while (next < items.length) await fn(items[next++]);
  };
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, worker));
}

/** Flows of one wallet over the given signatures. Stops quietly when time runs out. */
async function flowsOf(ctx: Ctx, address: string, sigs: SigInfo[]): Promise<{ flows: Flow[]; complete: boolean }> {
  const out: (Flow | null)[] = new Array(sigs.length).fill(null);
  let complete = true;
  const ok = sigs.map((s, i) => ({ s, i })).filter(({ s }) => !s.err);
  await pool(ok, CONCURRENCY, async ({ s, i }) => {
    try {
      const sum = await txSummary(ctx, s.signature);
      out[i] = sum ? flowFor(sum, address) : null;
    } catch (err) {
      complete = false;
      if (!(err instanceof OutOfTime)) console.error("[trace] tx failed:", err instanceof Error ? err.message : err);
    }
  });
  return { flows: out.filter((f): f is Flow => f !== null), complete };
}

type Pricer = (asset: string) => number | null;

function terminalStatus(label: Label | null): NodeStatus | null {
  if (!label) return null;
  if (label.kind === "exchange") return "exchange";
  if (label.kind === "bridge") return "bridge";
  return "service";
}

/** Follows the money one wallet received from its parent. */
async function expand(ctx: Ctx, node: TraceNode, since: number | null, maxDepth: number, lim: Limits, price: Pricer, seen: Set<string>): Promise<void> {
  const fixed = terminalStatus(node.label);
  if (fixed) {
    node.status = fixed;
    return;
  }
  if (node.depth >= maxDepth) {
    node.status = "not_traced";
    return;
  }
  let sigs: SigInfo[];
  try {
    sigs = await signatures(ctx, node.address, lim.hopTxs);
  } catch (err) {
    if (!(err instanceof OutOfTime)) console.error("[trace] signatures failed:", err instanceof Error ? err.message : err);
    node.status = "not_traced";
    return;
  }
  const after = since === null ? sigs : sigs.filter((s) => (s.blockTime ?? 0) >= since);
  const oldest = sigs[sigs.length - 1]?.blockTime ?? null;
  if (sigs.length >= lim.hopTxs && oldest !== null && since !== null && oldest > since) {
    // So many transactions since it got the money that we cannot see them all.
    node.status = "busy";
    return;
  }
  const { flows, complete } = await flowsOf(ctx, node.address, after);
  if (!complete && !flows.length) {
    node.status = "not_traced";
    return;
  }
  // The first entry of `seen` is the traced wallet: money sent back to it is not a new place.
  const root = seen.values().next().value;
  const recipients = recipientsOf(flows).filter((r) => r.address !== node.address && r.address !== root && !isDust(r.amounts));
  const valued = recipients.map((r) => ({ r, usd: usdOf(r.amounts, price) })).sort((a, b) => b.usd - a.usd);
  node.sentOnUsd = valued.reduce((s, v) => s + v.usd, 0);
  if (!valued.length) {
    node.status = "holding";
    return;
  }
  node.status = "moved";

  // Most of it went to one exchange: this is very likely that exchange's deposit address for one customer.
  const byExchange = new Map<string, number>();
  for (const v of valued) if (v.r.label?.kind === "exchange") byExchange.set(v.r.label.name, (byExchange.get(v.r.label.name) ?? 0) + v.usd);
  for (const [name, usd] of byExchange) if (node.sentOnUsd > 0 && usd / node.sentOnUsd >= DEPOSIT_SHARE) node.depositOf = name;
  if (node.depositOf) node.status = "deposit";

  const shown = valued.slice(0, MAX_CHILDREN);
  node.otherCount = valued.length - shown.length;
  node.otherUsd = valued.slice(MAX_CHILDREN).reduce((s, v) => s + v.usd, 0);
  node.children = shown.map(({ r, usd }) => ({
    address: r.address,
    label: r.label,
    depth: node.depth + 1,
    received: r.amounts,
    usd,
    status: "not_traced" as NodeStatus,
    depositOf: null,
    sentOnUsd: 0,
    children: [],
    otherCount: 0,
    otherUsd: 0,
  }));

  // Follow the biggest unlabelled recipients further, once each.
  const follow = node.children.filter((c) => !c.label && !seen.has(c.address)).slice(0, lim.branches);
  for (const c of node.children) {
    const fixedChild = terminalStatus(c.label);
    if (fixedChild) c.status = fixedChild;
  }
  for (const c of follow) seen.add(c.address);
  await pool(follow, 2, async (c) => {
    const firstIn = recipients.find((r) => r.address === c.address)?.firstTime ?? since;
    await expand(ctx, c, firstIn, maxDepth, lim, price, seen);
  });
}

function collectDestinations(node: TraceNode, out: Map<string, Destination>): void {
  for (const c of node.children) {
    if (c.status === "moved") {
      collectDestinations(c, out);
      continue;
    }
    const d = out.get(c.address) ?? { address: c.address, label: c.label, status: c.status, depositOf: c.depositOf, depth: c.depth, amounts: [], usd: 0 };
    d.amounts = totals([d.amounts, c.received]);
    d.usd += c.usd;
    out.set(c.address, d);
  }
}

async function priceAssets(assets: string[]): Promise<Record<string, AssetInfo>> {
  const mints = [...new Set(assets.map((a) => (a === SOL ? WSOL_MINT : a)))].slice(0, 100);
  const out: Record<string, AssetInfo> = {};
  let data: Map<string, MultiTokenItem["attributes"]> = new Map();
  try {
    data = await getTokensMulti(mints);
  } catch (err) {
    console.error("[trace] prices failed:", err instanceof Error ? err.message : err);
  }
  for (const m of mints) {
    const d = data.get(m);
    const asset = m === WSOL_MINT ? SOL : m;
    const p = d?.price_usd ? Number(d.price_usd) : null;
    out[asset] = {
      symbol: asset === SOL ? "SOL" : d?.symbol || `${m.slice(0, 4)}…`,
      name: asset === SOL ? "Solana" : d?.name || "Unknown token",
      priceUsd: p !== null && Number.isFinite(p) ? p : null,
      image: d?.image_url && !d.image_url.includes("missing") ? d.image_url : null,
    };
  }
  return out;
}

function view(f: Flow, price: Pricer): FlowView {
  const other = f.sent.length ? f.to[0] : f.from[0];
  const counterparty = other?.owner ?? null;
  const value = Math.max(usdOf(f.sent, price), usdOf(f.received, price));
  return { signature: f.signature, time: f.time, kind: f.kind, sent: f.sent, received: f.received, counterparty, counterpartyLabel: counterparty ? labelFor(counterparty) : null, via: f.via, flashLoan: f.flashLoan, usd: value };
}

export async function getCachedTrace(target: string): Promise<TraceResult | null> {
  return readJson<TraceResult>(KEY.result(target));
}

/**
 * Builds the full trace for a wallet address or a transaction signature.
 * Throws only when nothing at all could be read (bad input or RPC down).
 */
export async function buildTrace(target: string, kind: "wallet" | "transaction", opts: { fresh?: boolean } = {}): Promise<TraceResult> {
  if (!opts.fresh) {
    const cached = await getCachedTrace(target);
    if (cached) return cached;
  }

  const lim = TRACE_LIMITS;
  const ctx: Ctx = { deadline: Date.now() + lim.budgetMs, busyHits: 0, stopped: false };
  let partial = false;

  // A transaction: show what it changed, then trace the wallet that signed it.
  let incidentSummary: TxSummary | null = null;
  let root = target;
  if (kind === "transaction") {
    incidentSummary = await txSummary(ctx, target);
    if (!incidentSummary?.feePayer) throw new Error("Transaction not found.");
    root = incidentSummary.feePayer;
  }

  const sigs = await signatures(ctx, root, lim.txs);
  const funderP = firstFunder(root, 6_000);
  const balanceP = (async () => {
    try {
      const [lamports, tokens] = await Promise.all([getSolBalanceLamports(root), getWalletTokens(root)]);
      return { sol: lamports / LAMPORTS_PER_SOL, tokens: tokens.filter((t) => t.amount > 0) };
    } catch {
      return null;
    }
  })();

  const { flows, complete } = await flowsOf(ctx, root, sigs);
  if (!complete) partial = true;

  const assetsUsed = new Set<string>([SOL]);
  for (const f of flows) for (const a of [...f.sent, ...f.received]) assetsUsed.add(a.asset);
  if (incidentSummary) for (const d of incidentSummary.deltas) assetsUsed.add(d.asset);
  const bal = await balanceP;
  for (const t of bal?.tokens ?? []) assetsUsed.add(t.mint);
  const assets = await priceAssets([...assetsUsed]);
  const price: Pricer = (a) => assets[a]?.priceUsd ?? null;

  // The tree: root -> recipients -> their recipients ...
  const rootLabel = labelFor(root);
  const tree: TraceNode = { address: root, label: rootLabel, depth: 0, received: [], usd: 0, status: "moved", depositOf: null, sentOnUsd: 0, children: [], otherCount: 0, otherUsd: 0 };
  const seen = new Set<string>([root]);
  // Budget left after the root's own transactions goes to the hops.
  const hopCtx: Ctx = { deadline: Math.max(ctx.deadline, Date.now() + 4_000), busyHits: ctx.busyHits, stopped: false };
  try {
    await expandRoot(hopCtx, tree, flows, lim, price, seen);
  } catch (err) {
    if (!(err instanceof OutOfTime)) console.error("[trace] hops failed:", err instanceof Error ? err.message : err);
    partial = true;
  }
  if (hopCtx.stopped || Date.now() > hopCtx.deadline) partial = true;

  const destMap = new Map<string, Destination>();
  collectDestinations(tree, destMap);
  const destinations = [...destMap.values()].sort((a, b) => b.usd - a.usd);

  const outFlows = flows.filter((f) => f.kind === "send" || f.kind === "bridge");
  const rootRecipients = recipientsOf(flows);
  const toBridges = rootRecipients.filter((r) => r.label?.kind === "bridge");
  const toExchanges = rootRecipients.filter((r) => r.label?.kind === "exchange");
  const funding = await funderP;

  let incident: IncidentView | null = null;
  if (incidentSummary) {
    const changes = incidentSummary.deltas
      .map((d) => ({ owner: d.owner, label: labelFor(d.owner), asset: d.asset, amount: d.amount, usd: d.amount * (price(d.asset) ?? 0) }))
      .sort((a, b) => Math.abs(b.usd) - Math.abs(a.usd) || Math.abs(b.amount) - Math.abs(a.amount))
      .slice(0, 40);
    incident = {
      signature: incidentSummary.signature,
      time: incidentSummary.time,
      signer: incidentSummary.feePayer,
      flashLoan: incidentSummary.flashLoan,
      programs: incidentSummary.programs.map((p) => ({ address: p, label: labelFor(p) })),
      changes,
    };
  }

  const balance = bal
    ? (() => {
        const tokens = bal.tokens
          .map((t) => ({ asset: t.mint, amount: t.amount, usd: t.amount * (price(t.mint) ?? 0) }))
          .sort((a, b) => b.usd - a.usd)
          .slice(0, 12);
        const solUsd = bal.sol * (price(SOL) ?? 0);
        return { sol: bal.sol, usd: solUsd + tokens.reduce((s, t) => s + t.usd, 0), tokens };
      })()
    : null;

  let crossChain: CrossChain | null = null;
  try {
    const bridgeFlows = flows.filter((f) => f.kind === "bridge");
    crossChain = await followBridges(
      bridgeFlows,
      (f) => labelFor(f.to[0]?.owner ?? "")?.name ?? "Bridge",
      (a) => usdOf(a, price),
      25_000,
    );
    if (crossChain?.partial) partial = true;
  } catch (err) {
    console.error("[trace] cross-chain failed:", err instanceof Error ? err.message : err);
  }

  const times = flows.map((f) => f.time).filter((t): t is number => t !== null);
  const result: TraceResult = {
    target,
    kind,
    root,
    rootLabel,
    limits: lim,
    checkedAt: new Date().toISOString(),
    partial,
    incident,
    activity: {
      scanned: sigs.length,
      hasMore: sigs.length >= lim.txs,
      firstTime: times.length ? Math.min(...times) : null,
      lastTime: times.length ? Math.max(...times) : null,
      flashLoans: flows.filter((f) => f.flashLoan).length,
    },
    totals: {
      sentUsd: usdOf(totals(outFlows.map((f) => f.sent)), price),
      receivedUsd: usdOf(totals(flows.filter((f) => f.kind === "receive").map((f) => f.received)), price),
      bridgedUsd: usdOf(totals(toBridges.map((r) => r.amounts)), price),
      toExchangesUsd: usdOf(totals(toExchanges.map((r) => r.amounts)), price),
    },
    funder:
      funding?.status === "found" && funding.funder
        ? { address: funding.funder, label: labelFor(funding.funder), sol: funding.lamports !== null ? funding.lamports / LAMPORTS_PER_SOL : null, time: funding.fundedAt, signature: funding.signature }
        : null,
    balance,
    timeline: flows.slice(0, MAX_TIMELINE).map((f) => view(f, price)),
    tree,
    destinations,
    assets,
    newestSignature: sigs[0]?.signature ?? null,
    crossChain,
  };
  await writeJson(KEY.result(target), result, partial ? 60 : 180);
  return result;
}

async function expandRoot(ctx: Ctx, tree: TraceNode, flows: Flow[], lim: Limits, price: Pricer, seen: Set<string>): Promise<void> {
  // The root's recipients come from the flows we already have; expand() reads the next hops.
  const recipients = recipientsOf(flows).filter((r) => r.address !== tree.address && !isDust(r.amounts));
  const valued = recipients.map((r) => ({ r, usd: usdOf(r.amounts, price) })).sort((a, b) => b.usd - a.usd);
  tree.sentOnUsd = valued.reduce((s, v) => s + v.usd, 0);
  tree.status = valued.length ? "moved" : "holding";
  const shown = valued.slice(0, MAX_CHILDREN);
  tree.otherCount = valued.length - shown.length;
  tree.otherUsd = valued.slice(MAX_CHILDREN).reduce((s, v) => s + v.usd, 0);
  tree.children = shown.map(({ r, usd }) => ({
    address: r.address,
    label: r.label,
    depth: 1,
    received: r.amounts,
    usd,
    status: terminalStatus(r.label) ?? ("not_traced" as NodeStatus),
    depositOf: null,
    sentOnUsd: 0,
    children: [],
    otherCount: 0,
    otherUsd: 0,
  }));
  const follow = tree.children.filter((c) => !c.label).slice(0, lim.branches);
  for (const c of follow) seen.add(c.address);
  await pool(follow, 2, async (c) => {
    const firstIn = recipients.find((r) => r.address === c.address)?.firstTime ?? null;
    await expand(ctx, c, firstIn, lim.depth, lim, price, seen);
  });
}

/** New moves of a wallet after a known signature, for live tracking. */
export async function liveMoves(address: string, after: string | null): Promise<{ moves: FlowView[]; newest: string | null; assets: Record<string, AssetInfo> }> {
  const ctx: Ctx = { deadline: Date.now() + 9_000, busyHits: 0, stopped: false };
  const sigs = await signatures(ctx, address, 15, after ?? undefined);
  if (!sigs.length) return { moves: [], newest: after, assets: {} };
  const { flows } = await flowsOf(ctx, address, sigs.slice(0, 8));
  const used = new Set<string>([SOL]);
  for (const f of flows) for (const a of [...f.sent, ...f.received]) used.add(a.asset);
  const assets = await priceAssets([...used]);
  const price: Pricer = (a) => assets[a]?.priceUsd ?? null;
  return { moves: flows.map((f) => view(f, price)), newest: sigs[0].signature, assets };
}

// ---------- Project scan: who is attacking this program, token or vault? ----------

export const SCAN_LIMITS = { sigs: 1000, read: 150, budgetMs: 45_000 } as const;

export interface SuspectTx {
  signature: string;
  time: number | null;
  signer: string | null;
  failed: boolean;
  flashLoan: boolean;
  reasons: string[];
  score: number;
  /** Net value the signer gained in this transaction. */
  gainUsd: number;
  /** Value that left accounts other than the signer. */
  outUsd: number;
}

export interface Suspect {
  address: string;
  label: Label | null;
  score: number;
  reasons: string[];
  txs: number;
  failed: number;
  gainUsd: number;
  firstTime: number | null;
  lastTime: number | null;
  /** Days between the wallet's first SOL and its first transaction here, when known. */
  ageDays: number | null;
  fundedBy: string | null;
}

export interface ScanResult {
  target: string;
  kind: "program" | "token" | "account";
  label: Label | null;
  checkedAt: string;
  partial: boolean;
  /** Signatures listed, transactions read, and the time they cover. */
  listed: number;
  read: number;
  fromTime: number | null;
  toTime: number | null;
  /** Pass as `before` to scan the next, older batch. */
  oldestSignature: string | null;
  suspects: Suspect[];
  txs: SuspectTx[];
  counts: { flashLoans: number; failed: number; bigOutflows: number; signers: number };
  assets: Record<string, AssetInfo>;
}

const SCAN_MAX_PAGES = 30;
const SCAN_WINDOW_S = 600;
const BIG_OUT_USD = 50_000;
const BIG_GAIN_USD = 10_000;
const FAILED_ATTEMPTS = 3;
const NEW_WALLET_DAYS = 7;

function omitTags<T extends { tags: unknown; weights: unknown }>(o: T): Omit<T, "tags" | "weights"> {
  const copy: Partial<T> = { ...o };
  delete copy.tags;
  delete copy.weights;
  return copy as Omit<T, "tags" | "weights">;
}

const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

export async function accountKind(address: string): Promise<"program" | "token" | "account"> {
  type Info = { value: { executable: boolean; data: unknown } | null };
  const r = await rpc<Info>("getAccountInfo", [address, { encoding: "jsonParsed", commitment: "confirmed" }], { timeoutMs: 8_000 });
  if (r.value?.executable) return "program";
  const data = r.value?.data as { parsed?: { type?: string } } | undefined;
  return data?.parsed?.type === "mint" ? "token" : "account";
}

const scanKey = (target: string, before: string | null) => `trace:scan:v2:${target}:${before ?? "new"}`;

export async function getCachedScan(target: string, before: string | null): Promise<ScanResult | null> {
  return readJson<ScanResult>(scanKey(target, before));
}

/**
 * Reads the latest transactions of a program, token or vault and ranks the wallets that signed
 * them by how suspicious their transactions look: flash loans, large value leaving other
 * accounts, new tokens minted, a big gain for the signer, repeated failed attempts, and a
 * wallet funded only days before. A ranking to start from, not proof.
 */
export async function scanProject(target: string, opts: { before?: string | null; at?: number | null; fresh?: boolean } = {}): Promise<ScanResult> {
  const before = opts.before ?? null;
  const at = opts.at ?? null;
  const cacheId = at ? `at${at}` : before;
  if (!opts.fresh) {
    const hit = await readJson<ScanResult>(scanKey(target, cacheId));
    if (hit && !hit.partial) return hit;
  }
  const ctx: Ctx = { deadline: Date.now() + SCAN_LIMITS.budgetMs, busyHits: 0, stopped: false };
  const kind = await accountKind(target);
  let sigs = await call<SigInfo[]>(ctx, "getSignaturesForAddress", [target, { limit: SCAN_LIMITS.sigs, commitment: "confirmed", ...(before ? { before } : {}) }]);
  if (at) {
    // Walk back (1,000 signatures per call, cheap) until the list reaches the chosen time,
    // keeping the transactions within ten minutes of it.
    for (let page = 0; page < SCAN_MAX_PAGES && sigs.length; page++) {
      const last = sigs[sigs.length - 1];
      if ((last.blockTime ?? 0) <= at - SCAN_WINDOW_S) break;
      const more = await call<SigInfo[]>(ctx, "getSignaturesForAddress", [target, { limit: SCAN_LIMITS.sigs, commitment: "confirmed", before: last.signature }]);
      if (!more.length) break;
      sigs = [...sigs.filter((x) => (x.blockTime ?? 0) <= at + SCAN_WINDOW_S), ...more];
    }
    sigs = sigs.filter((x) => Math.abs((x.blockTime ?? 0) - at) <= SCAN_WINDOW_S);
  }
  // Successful transactions first: that is where money moves. Some failed ones show who kept trying.
  // With a time given, read the transactions closest to it first: that is where the attack is.
  const ordered = at ? [...sigs].sort((a, b) => Math.abs((a.blockTime ?? 0) - at) - Math.abs((b.blockTime ?? 0) - at)) : sigs;
  const ok = ordered.filter((x) => !x.err);
  const bad = ordered.filter((x) => x.err);
  const toRead = [...ok.slice(0, SCAN_LIMITS.read - Math.min(30, bad.length)), ...bad.slice(0, 30)].slice(0, SCAN_LIMITS.read);
  const oldestRead = [...toRead].sort((a, b) => (a.blockTime ?? 0) - (b.blockTime ?? 0))[0];
  const summaries: TxSummary[] = [];
  let partial = false;
  try {
    await pool(toRead, CONCURRENCY, async (s) => {
      const t = await txSummary(ctx, s.signature);
      if (t) summaries.push(t);
    });
  } catch (err) {
    if (!(err instanceof OutOfTime)) throw err;
    partial = true;
  }
  if (summaries.length < toRead.length) partial = true;

  const used = new Set<string>([SOL]);
  for (const s of summaries) for (const d of s.deltas) used.add(d.asset);
  const assets = await priceAssets([...used]);
  const val = (asset: string, amount: number) => amount * (assets[asset]?.priceUsd ?? 0);

  type Tagged = SuspectTx & { tags: Map<string, string>; weights: Map<string, number> };
  const txs: Tagged[] = summaries.map((s) => {
    const signer = s.feePayer;
    // Net value change of the signer and of everyone else together. In a fair swap both are
    // about zero (a pool gives one token and gets another); in an exploit the others lose.
    let gainUsd = 0;
    let othersUsd = 0;
    const supply = new Map<string, number>();
    for (const d of s.deltas) {
      if (d.owner === signer) gainUsd += val(d.asset, d.amount);
      else othersUsd += val(d.asset, d.amount);
      supply.set(d.asset, (supply.get(d.asset) ?? 0) + d.amount);
    }
    const outUsd = Math.max(0, -othersUsd);
    // One reason per kind, so a wallet's list stays short.
    const tags = new Map<string, string>();
    const weights = new Map<string, number>();
    const flag = (key: string, text: string, weight: number) => {
      tags.set(key, text);
      weights.set(key, weight);
    };
    if (s.flashLoan) flag("flash", "flash loan", 3);
    if (outUsd >= BIG_OUT_USD) flag("out", `others lost ${money(outUsd)} net`, outUsd >= 1_000_000 ? 5 : 3);
    if (gainUsd >= BIG_GAIN_USD) flag("gain", `signer gained ${money(gainUsd)}`, gainUsd >= 100_000 ? 3 : 2);
    for (const [asset, amount] of supply) {
      if (asset === SOL || amount <= 0) continue;
      const minted = val(asset, amount);
      if (minted >= BIG_OUT_USD) flag(`mint:${asset}`, `${Math.round(amount).toLocaleString("en-US")} new ${assets[asset]?.symbol ?? "tokens"} minted (${money(minted)})`, 4);
    }
    const reasons = [...tags.values()];
    if (s.failed) reasons.push("failed");
    const score = [...weights.values()].reduce((a, b) => a + b, 0);
    return { signature: s.signature, time: s.time, signer, failed: s.failed, flashLoan: s.flashLoan, reasons, score, gainUsd, outUsd, tags, weights };
  });

  // A wallet scores each reason once, at its strongest: a bot repeating flash loans is not ten times worse.
  const bySigner = new Map<string, Suspect & { tags: Map<string, string>; weights: Map<string, number> }>();
  for (const t of txs) {
    if (!t.signer) continue;
    const s = bySigner.get(t.signer) ?? { address: t.signer, label: labelFor(t.signer), score: 0, reasons: [], txs: 0, failed: 0, gainUsd: 0, firstTime: null, lastTime: null, ageDays: null, fundedBy: null, tags: new Map(), weights: new Map() };
    s.txs++;
    if (t.failed) s.failed++;
    s.gainUsd += t.gainUsd;
    if (t.time !== null) {
      s.firstTime = s.firstTime === null ? t.time : Math.min(s.firstTime, t.time);
      s.lastTime = s.lastTime === null ? t.time : Math.max(s.lastTime, t.time);
    }
    for (const [k, v] of t.tags) {
      const w = t.weights.get(k) ?? 0;
      if (!s.tags.has(k) || w > (s.weights.get(k) ?? 0)) {
        s.tags.set(k, v);
        s.weights.set(k, w);
      }
    }
    bySigner.set(t.signer, s);
  }
  for (const s of bySigner.values()) {
    s.score = [...s.weights.values()].reduce((a, b) => a + b, 0);
    s.reasons = [...s.tags.values()];
    if (s.tags.has("gain") && s.gainUsd >= BIG_GAIN_USD) s.reasons = s.reasons.map((r) => (r.startsWith("signer gained") ? `signer gained ${money(s.gainUsd)} in total` : r));
    if (s.failed >= FAILED_ATTEMPTS) {
      s.reasons.push(`${s.failed} failed attempts`);
      s.score += 2;
    }
  }
  let suspects: Suspect[] = [...bySigner.values()]
    .filter((s) => s.score >= 3 && s.label?.kind !== "exchange")
    .map(omitTags)
    .sort((a, b) => b.score - a.score || b.gainUsd - a.gainUsd);

  // How old are the top suspects? A wallet funded days before an attack is a classic sign.
  await Promise.all(
    suspects.slice(0, 4).map(async (s) => {
      const left = ctx.deadline - Date.now() - 1_000;
      if (left < 2_000) return;
      const f = await firstFunder(s.address, Math.min(6_000, left)).catch(() => null);
      if (f?.status !== "found" || !f.funder) return;
      s.fundedBy = f.funder;
      if (f.fundedAt && s.firstTime) {
        s.ageDays = Math.max(0, (s.firstTime - f.fundedAt) / DAY);
        if (s.ageDays <= NEW_WALLET_DAYS) {
          s.reasons.push(s.ageDays < 1 ? "wallet funded the same day" : `wallet funded ${Math.round(s.ageDays)} days before`);
          s.score += 2;
        }
      }
    }),
  );
  suspects = suspects.sort((a, b) => b.score - a.score || b.gainUsd - a.gainUsd).slice(0, 20);

  const times = txs.map((t) => t.time).filter((t): t is number => t !== null);
  const result: ScanResult = {
    target,
    kind,
    label: labelFor(target),
    checkedAt: new Date().toISOString(),
    partial,
    listed: sigs.length,
    read: summaries.length,
    fromTime: times.length ? Math.min(...times) : null,
    toTime: times.length ? Math.max(...times) : null,
    oldestSignature: oldestRead?.signature ?? null,
    suspects,
    txs: txs
      .filter((t) => t.score > 0)
      .map(omitTags)
      .sort((a, b) => b.score - a.score || (b.time ?? 0) - (a.time ?? 0))
      .slice(0, 60),
    counts: { flashLoans: txs.filter((t) => t.flashLoan).length, failed: txs.filter((t) => t.failed).length, bigOutflows: txs.filter((t) => t.outUsd >= BIG_OUT_USD).length, signers: bySigner.size },
    assets,
  };
  await writeJson(scanKey(target, cacheId), result, partial ? 60 : cacheId ? 3_600 : 120);
  return result;
}
