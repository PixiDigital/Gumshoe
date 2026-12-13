/**
 * Pure helpers for the money trace. No network calls, so they can be tested with recorded
 * transactions.
 *
 * A transaction is reduced to balance changes per owner: for every wallet (or program-owned
 * account) and every token, how much it went up or down. SOL and wrapped SOL count as one
 * asset, so wrapping and unwrapping never look like a transfer. From those changes we read
 * what a wallet sent, what it got back, and who received it.
 */

import { isPlumbing, labelFor, type Label } from "./labels";

export const SOL = "SOL";
const WSOL_MINT = "So11111111111111111111111111111111111111112";
/** SOL changes below this are rent for token accounts and fees, not transfers. */
const SOL_DUST = 0.003;

type AccountKey = string | { pubkey: string };

type TokenBalance = {
  accountIndex: number;
  mint: string;
  owner?: string;
  uiTokenAmount: { amount: string; decimals: number };
};

/** The parts of a jsonParsed getTransaction result that the trace reads. */
export interface RawTransaction {
  blockTime?: number | null;
  meta: {
    err: unknown;
    fee?: number;
    preBalances?: number[];
    postBalances?: number[];
    preTokenBalances?: TokenBalance[] | null;
    postTokenBalances?: TokenBalance[] | null;
    logMessages?: string[] | null;
  } | null;
  transaction: { signatures?: string[]; message: { accountKeys?: AccountKey[] } };
}

export type Delta = { owner: string; asset: string; amount: number };

/** A transaction reduced to what the trace needs. Small enough to cache. */
export interface TxSummary {
  signature: string;
  time: number | null;
  failed: boolean;
  feePayer: string | null;
  /** Programs called by the transaction (top level and one level down), plumbing removed. */
  programs: string[];
  /** The transaction logs mention a flash loan (borrow and repay inside one transaction). */
  flashLoan: boolean;
  deltas: Delta[];
}

function keyOf(k: AccountKey): string {
  return typeof k === "string" ? k : k.pubkey;
}

function toAmount(raw: string, decimals: number): number {
  const n = Number(raw);
  return Number.isFinite(n) ? n / 10 ** decimals : 0;
}

export function summarizeTx(tx: RawTransaction | null, signature: string): TxSummary | null {
  if (!tx || !tx.meta) return null;
  const meta = tx.meta;
  const keys = (tx.transaction?.message?.accountKeys ?? []).map(keyOf);
  const sums = new Map<string, number>();
  const add = (owner: string, asset: string, amount: number) => {
    if (!owner || !amount) return;
    const k = `${owner}|${asset}`;
    sums.set(k, (sums.get(k) ?? 0) + amount);
  };

  // Token balances, by owner. Accounts that exist only before or only after count as 0 on the other side.
  const tokenAccounts = new Set<number>();
  const pre = meta.preTokenBalances ?? [];
  const post = meta.postTokenBalances ?? [];
  const byIndex = new Map<number, { mint: string; owner?: string; decimals: number; pre: number; post: number }>();
  for (const b of pre) {
    tokenAccounts.add(b.accountIndex);
    byIndex.set(b.accountIndex, { mint: b.mint, owner: b.owner, decimals: b.uiTokenAmount.decimals, pre: toAmount(b.uiTokenAmount.amount, b.uiTokenAmount.decimals), post: 0 });
  }
  for (const b of post) {
    tokenAccounts.add(b.accountIndex);
    const row = byIndex.get(b.accountIndex) ?? { mint: b.mint, owner: b.owner, decimals: b.uiTokenAmount.decimals, pre: 0, post: 0 };
    row.post = toAmount(b.uiTokenAmount.amount, b.uiTokenAmount.decimals);
    row.owner = row.owner ?? b.owner;
    byIndex.set(b.accountIndex, row);
  }
  for (const row of byIndex.values()) {
    if (!row.owner) continue;
    add(row.owner, row.mint === WSOL_MINT ? SOL : row.mint, row.post - row.pre);
  }

  // Native SOL, for accounts that are not token accounts. The fee is added back to the payer,
  // so paying a fee is not read as sending money.
  const preB = meta.preBalances ?? [];
  const postB = meta.postBalances ?? [];
  for (let i = 0; i < keys.length; i++) {
    if (tokenAccounts.has(i)) continue;
    let d = (postB[i] ?? 0) - (preB[i] ?? 0);
    if (i === 0) d += meta.fee ?? 0;
    if (d) add(keys[i], SOL, d / 1e9);
  }

  const deltas: Delta[] = [];
  for (const [k, amount] of sums) {
    const [owner, asset] = k.split("|");
    if (asset === SOL ? Math.abs(amount) < SOL_DUST : Math.abs(amount) < 1e-9) continue;
    deltas.push({ owner, asset, amount });
  }

  const logs = meta.logMessages ?? [];
  const programs = new Set<string>();
  for (const line of logs) {
    const m = /^Program (\S+) invoke \[(\d+)\]$/.exec(line);
    if (m && Number(m[2]) <= 2 && !isPlumbing(m[1])) programs.add(m[1]);
  }

  return {
    signature,
    time: tx.blockTime ?? null,
    failed: Boolean(meta.err),
    feePayer: keys[0] ?? null,
    programs: [...programs],
    flashLoan: logs.some((l) => /flash ?(borrow|loan)/i.test(l)),
    deltas,
  };
}

export type Amount = { asset: string; amount: number };

export type FlowKind = "send" | "receive" | "swap" | "bridge" | "other";

/** What one transaction did for one wallet. */
export interface Flow {
  signature: string;
  time: number | null;
  kind: FlowKind;
  sent: Amount[];
  received: Amount[];
  /** Who got the money this wallet sent (owner, asset, amount), biggest first. */
  to: Delta[];
  /** Who sent the money this wallet received. */
  from: Delta[];
  /** Named programs or services involved (bridge, DEX, lending). */
  via: string[];
  flashLoan: boolean;
}

function viaLabels(s: TxSummary): Label[] {
  const out: Label[] = [];
  for (const p of s.programs) {
    const l = labelFor(p);
    if (l && !out.some((o) => o.name === l.name)) out.push(l);
  }
  return out;
}

export function flowFor(s: TxSummary, wallet: string): Flow | null {
  if (s.failed) return null;
  const mine = s.deltas.filter((d) => d.owner === wallet);
  if (!mine.length) return null;
  const sent = mine.filter((d) => d.amount < 0).map((d) => ({ asset: d.asset, amount: -d.amount }));
  const received = mine.filter((d) => d.amount > 0).map((d) => ({ asset: d.asset, amount: d.amount }));
  const sentAssets = new Set(sent.map((a) => a.asset));
  const gotAssets = new Set(received.map((a) => a.asset));

  let to = s.deltas.filter((d) => d.owner !== wallet && d.amount > 0 && sentAssets.has(d.asset)).sort((a, b) => b.amount - a.amount);
  const from = s.deltas.filter((d) => d.owner !== wallet && d.amount < 0 && gotAssets.has(d.asset)).map((d) => ({ ...d, amount: -d.amount })).sort((a, b) => b.amount - a.amount);

  const via = viaLabels(s);
  const swapped = sent.length > 0 && received.some((r) => !sentAssets.has(r.asset));
  const bridgeProgram = s.programs.find((p) => labelFor(p)?.kind === "bridge") ?? null;
  // Money went into a bridge program and nothing came back: it left Solana, even when it was
  // swapped first inside the same transaction (then the pools only passed it through).
  if (sent.length && !swapped && bridgeProgram && !to.some((d) => labelFor(d.owner)?.kind === "bridge")) {
    to = sent.map((a) => ({ owner: bridgeProgram, asset: a.asset, amount: a.amount }));
  }
  const bridge = to.some((d) => labelFor(d.owner)?.kind === "bridge");

  let kind: FlowKind = "other";
  if (sent.length && bridge) kind = "bridge";
  else if (swapped) kind = "swap";
  else if (sent.length) kind = "send";
  else if (received.length) kind = "receive";

  return { signature: s.signature, time: s.time, kind, sent, received, to, from, via: via.map((l) => l.name), flashLoan: s.flashLoan };
}

/** One counterparty that received money from the traced wallet, summed over all its transactions. */
export interface Recipient {
  address: string;
  label: Label | null;
  amounts: Amount[];
  txCount: number;
  firstTime: number | null;
  lastTime: number | null;
}

/**
 * Sums plain transfers out of a wallet by recipient. Swaps go to the pool that traded with
 * the wallet, so they are left out: the money stays with the wallet in another token.
 */
export function recipientsOf(flows: Flow[]): Recipient[] {
  const by = new Map<string, Recipient>();
  for (const f of flows) {
    if (f.kind !== "send" && f.kind !== "bridge") continue;
    for (const d of f.to) {
      const r = by.get(d.owner) ?? { address: d.owner, label: labelFor(d.owner), amounts: [], txCount: 0, firstTime: null, lastTime: null };
      const a = r.amounts.find((x) => x.asset === d.asset);
      if (a) a.amount += d.amount;
      else r.amounts.push({ asset: d.asset, amount: d.amount });
      r.txCount++;
      if (f.time !== null) {
        r.firstTime = r.firstTime === null ? f.time : Math.min(r.firstTime, f.time);
        r.lastTime = r.lastTime === null ? f.time : Math.max(r.lastTime, f.time);
      }
      by.set(d.owner, r);
    }
  }
  return [...by.values()];
}

/** Total of each asset over a list of amounts. */
export function totals(list: Amount[][]): Amount[] {
  const by = new Map<string, number>();
  for (const amounts of list) for (const a of amounts) by.set(a.asset, (by.get(a.asset) ?? 0) + a.amount);
  return [...by.entries()].map(([asset, amount]) => ({ asset, amount }));
}

/** USD value of a list of amounts; unknown prices count as 0. */
export function usdOf(amounts: Amount[], price: (asset: string) => number | null): number {
  return amounts.reduce((s, a) => s + a.amount * (price(a.asset) ?? 0), 0);
}

/** A 64-byte transaction signature in base58 (87 or 88 characters). */
export function looksLikeSignature(value: string): boolean {
  return /^[1-9A-HJ-NP-Za-km-z]{80,90}$/.test(value);
}
