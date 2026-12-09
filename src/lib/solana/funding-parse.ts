/**
 * Pure helpers for "who funded this wallet" tracing. No network calls here, so they can be
 * tested with recorded transactions.
 *
 * A wallet's funder is the account that sent it its first SOL. When several holders of one
 * token got their first SOL from the same wallet, one person may control all of them.
 */

export const SYSTEM_PROGRAM = "11111111111111111111111111111111";

/** jsonParsed instruction as returned by getTransaction. */
export interface ParsedInstruction {
  program?: string;
  programId?: string;
  parsed?: { type?: string; info?: Record<string, unknown> } | string;
}

type AccountKey = string | { pubkey: string; signer?: boolean };

/** The parts of a jsonParsed getTransaction result that we read. */
export interface ParsedTransaction {
  blockTime?: number | null;
  meta: {
    err: unknown;
    preBalances?: number[];
    postBalances?: number[];
    innerInstructions?: { instructions?: ParsedInstruction[] }[] | null;
  } | null;
  transaction: { message: { accountKeys?: AccountKey[]; instructions?: ParsedInstruction[] } };
}

export interface FundingHit {
  funder: string;
  lamports: number;
}

/** System program instructions that move SOL into a new or existing account. */
const SOL_INTO: Record<string, { from: string; to: string }> = {
  transfer: { from: "source", to: "destination" },
  transferWithSeed: { from: "source", to: "destination" },
  createAccount: { from: "source", to: "newAccount" },
  createAccountWithSeed: { from: "source", to: "newAccount" },
};

function keyOf(k: AccountKey): string {
  return typeof k === "string" ? k : k.pubkey;
}

function str(v: unknown): string | null {
  return typeof v === "string" && v.length > 0 ? v : null;
}

/**
 * Finds the account that sent SOL to `wallet` in this transaction.
 * 1. A System Program transfer / createAccount into the wallet (top level or inner).
 * 2. Otherwise the balance change: the account that lost the most SOL, if it lost at least
 *    what the wallet gained.
 * Returns null for failed transactions or when the wallet did not receive SOL.
 */
export function funderFromTransaction(tx: ParsedTransaction | null, wallet: string): FundingHit | null {
  if (!tx || !tx.meta || tx.meta.err) return null;
  const msg = tx.transaction?.message;
  const all: ParsedInstruction[] = [...(msg?.instructions ?? [])];
  for (const inner of tx.meta.innerInstructions ?? []) all.push(...(inner.instructions ?? []));

  for (const ix of all) {
    if (ix.programId !== SYSTEM_PROGRAM && ix.program !== "system") continue;
    if (!ix.parsed || typeof ix.parsed === "string") continue;
    const shape = ix.parsed.type ? SOL_INTO[ix.parsed.type] : undefined;
    if (!shape) continue;
    const info = ix.parsed.info ?? {};
    const from = str(info[shape.from]);
    const to = str(info[shape.to]);
    const lamports = Number(info.lamports ?? 0);
    if (to === wallet && from && from !== wallet && Number.isFinite(lamports) && lamports > 0) {
      return { funder: from, lamports };
    }
  }

  // Fallback: balance changes (covers programs that move SOL without a System transfer).
  const keys = (msg?.accountKeys ?? []).map(keyOf);
  const pre = tx.meta.preBalances ?? [];
  const post = tx.meta.postBalances ?? [];
  const idx = keys.indexOf(wallet);
  if (idx < 0 || pre.length !== keys.length || post.length !== keys.length) return null;
  const gained = post[idx] - pre[idx];
  if (!(gained > 0)) return null;
  let best: { i: number; lost: number } | null = null;
  for (let i = 0; i < keys.length; i++) {
    if (i === idx) continue;
    const lost = pre[i] - post[i];
    if (lost >= gained && (!best || lost > best.lost)) best = { i, lost };
  }
  return best ? { funder: keys[best.i], lamports: gained } : null;
}

/* ---------- grouping ---------- */

export type WalletRole = "holder" | "early_buyer";

export interface WalletFunding {
  /** found: funder known. old: too many transactions to reach the first one. none: no SOL inflow found. */
  status: "found" | "old" | "none";
  funder: string | null;
  lamports: number | null;
  /** Unix seconds of the funding transaction. */
  fundedAt: number | null;
  signature: string | null;
  /** Unix seconds of the wallet's first transaction, null when unknown. */
  firstSeen: number | null;
}

export interface TracedWallet {
  address: string;
  role: WalletRole;
  /** 1-based rank among holders or early buyers. */
  rank: number;
  /** % of supply for holders, null for early buyers. */
  pct: number | null;
  funding: WalletFunding | null;
}

export interface FundingGroup {
  /** Shared source of SOL. */
  funder: string;
  /** Traced wallets in this group (the funder too, when it is itself a traced wallet). */
  wallets: string[];
  /** The funder is a very busy wallet (often an exchange or a bot). */
  busy: boolean;
}

export const FRESH_DAYS = 7;

export function isFresh(f: WalletFunding | null, nowS: number): boolean {
  return !!f && f.firstSeen !== null && nowS - f.firstSeen < FRESH_DAYS * 86_400;
}

/**
 * Groups traced wallets that got their first SOL from the same source. A funder that is
 * itself one of the traced wallets joins its group, because that links them directly.
 * Only groups with 2+ wallets are returned, largest first.
 */
export function groupByFunder(traced: TracedWallet[], busyFunders: ReadonlySet<string> = new Set()): FundingGroup[] {
  const tracedSet = new Set(traced.map((t) => t.address));
  const byFunder = new Map<string, Set<string>>();
  for (const t of traced) {
    const f = t.funding;
    if (!f || f.status !== "found" || !f.funder) continue;
    const set = byFunder.get(f.funder) ?? new Set<string>();
    set.add(t.address);
    if (tracedSet.has(f.funder)) set.add(f.funder);
    byFunder.set(f.funder, set);
  }
  return [...byFunder.entries()]
    .filter(([, set]) => set.size >= 2)
    .map(([funder, set]) => ({ funder, wallets: [...set], busy: busyFunders.has(funder) }))
    .sort((a, b) => b.wallets.length - a.wallets.length || Number(a.busy) - Number(b.busy));
}

export interface FundingSummary {
  /** Wallets we tried to trace. */
  attempted: number;
  /** Wallets with an answer (funder found, too old to trace, or no SOL inflow found). */
  traced: number;
  /** Wallets whose first funder we found. Group verdicts are based on these. */
  withFunder: number;
  /** Size of the largest group funded by one non-busy wallet (0 when none). */
  largestGroup: number;
  /** Size of the largest group funded by a busy wallet (exchange or bot). */
  largestBusyGroup: number;
  /** Number of groups (2+ wallets) in total. */
  groups: number;
  /** Traced wallets first used in the last FRESH_DAYS days. */
  freshWallets: number;
  /** Early buyers included in the trace. */
  earlyBuyers: number;
  /** false when we ran out of time or RPC capacity before tracing everything. */
  complete: boolean;
}

export function summarize(traced: TracedWallet[], groups: FundingGroup[], complete: boolean, nowS: number): FundingSummary {
  const done = traced.filter((t) => t.funding !== null);
  const normal = groups.filter((g) => !g.busy);
  const busy = groups.filter((g) => g.busy);
  return {
    attempted: traced.length,
    traced: done.length,
    withFunder: done.filter((t) => t.funding?.status === "found").length,
    largestGroup: normal[0]?.wallets.length ?? 0,
    largestBusyGroup: busy[0]?.wallets.length ?? 0,
    groups: groups.length,
    freshWallets: done.filter((t) => isFresh(t.funding, nowS)).length,
    earlyBuyers: traced.filter((t) => t.role === "early_buyer").length,
    complete,
  };
}
