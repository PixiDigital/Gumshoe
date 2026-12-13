import { labelFor, type Label } from "./labels";
import { SOL, type TxSummary } from "./parse";

/**
 * What makes a transaction suspicious, in one place: used by the project scan on the page and
 * by the monitor that watches projects on its own. Pure: no network, easy to test.
 */

export const BIG_OUT_USD = 50_000;
export const BIG_GAIN_USD = 10_000;
export const FAILED_ATTEMPTS = 3;

export interface Flag {
  text: string;
  weight: number;
}

export interface ScoredTx {
  signature: string;
  time: number | null;
  signer: string | null;
  failed: boolean;
  flashLoan: boolean;
  reasons: string[];
  score: number;
  /** Net value the signer gained in this transaction. */
  gainUsd: number;
  /** Net value the other accounts lost together (a fair swap is about zero). */
  outUsd: number;
  /** Biggest value moved by anyone in the transaction, for "big money" alerts. */
  movedUsd: number;
  flags: Record<string, Flag>;
}

export interface RankedSigner {
  address: string;
  label: Label | null;
  score: number;
  reasons: string[];
  txs: number;
  failed: number;
  gainUsd: number;
  firstTime: number | null;
  lastTime: number | null;
}

export const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

export function scoreTx(s: TxSummary, price: (asset: string) => number | null, symbol: (asset: string) => string): ScoredTx {
  const val = (asset: string, amount: number) => amount * (price(asset) ?? 0);
  const signer = s.feePayer;
  // Net value change of the signer and of everyone else together. In a fair swap both are
  // about zero (a pool gives one token and gets another); in an exploit the others lose.
  let gainUsd = 0;
  let othersUsd = 0;
  let movedUsd = 0;
  const supply = new Map<string, number>();
  for (const d of s.deltas) {
    const v = val(d.asset, d.amount);
    if (d.owner === signer) gainUsd += v;
    else othersUsd += v;
    movedUsd = Math.max(movedUsd, Math.abs(v));
    supply.set(d.asset, (supply.get(d.asset) ?? 0) + d.amount);
  }
  const outUsd = Math.max(0, -othersUsd);
  const flags: Record<string, Flag> = {};
  if (s.flashLoan) flags.flash = { text: "flash loan", weight: 3 };
  if (outUsd >= BIG_OUT_USD) flags.out = { text: `others lost ${money(outUsd)} net`, weight: outUsd >= 1_000_000 ? 5 : 3 };
  if (gainUsd >= BIG_GAIN_USD) flags.gain = { text: `signer gained ${money(gainUsd)}`, weight: gainUsd >= 100_000 ? 3 : 2 };
  for (const [asset, amount] of supply) {
    if (asset === SOL || amount <= 0) continue;
    const minted = val(asset, amount);
    if (minted >= BIG_OUT_USD) flags[`mint:${asset}`] = { text: `${Math.round(amount).toLocaleString("en-US")} new ${symbol(asset)} minted (${money(minted)})`, weight: 4 };
  }
  const reasons = Object.values(flags).map((f) => f.text);
  if (s.failed) reasons.push("failed");
  const score = Object.values(flags).reduce((a, f) => a + f.weight, 0);
  return { signature: s.signature, time: s.time, signer, failed: s.failed, flashLoan: s.flashLoan, reasons, score, gainUsd, outUsd, movedUsd, flags };
}

/** Groups scored transactions by signer. A wallet scores each reason once, at its strongest. */
export function rankSigners(txs: ScoredTx[]): RankedSigner[] {
  const by = new Map<string, RankedSigner & { flags: Record<string, Flag> }>();
  for (const t of txs) {
    if (!t.signer) continue;
    const s = by.get(t.signer) ?? { address: t.signer, label: labelFor(t.signer), score: 0, reasons: [], txs: 0, failed: 0, gainUsd: 0, firstTime: null, lastTime: null, flags: {} };
    s.txs++;
    if (t.failed) s.failed++;
    s.gainUsd += t.gainUsd;
    if (t.time !== null) {
      s.firstTime = s.firstTime === null ? t.time : Math.min(s.firstTime, t.time);
      s.lastTime = s.lastTime === null ? t.time : Math.max(s.lastTime, t.time);
    }
    for (const [k, f] of Object.entries(t.flags)) if (!s.flags[k] || f.weight > s.flags[k].weight) s.flags[k] = f;
    by.set(t.signer, s);
  }
  const out: RankedSigner[] = [];
  for (const { flags, ...s } of by.values()) {
    s.score = Object.values(flags).reduce((a, f) => a + f.weight, 0);
    s.reasons = Object.entries(flags).map(([k, f]) => (k === "gain" && s.gainUsd >= BIG_GAIN_USD ? `signer gained ${money(s.gainUsd)} in total` : f.text));
    if (s.failed >= FAILED_ATTEMPTS) {
      s.reasons.push(`${s.failed} failed attempts`);
      s.score += 2;
    }
    out.push(s);
  }
  return out.sort((a, b) => b.score - a.score || b.gainUsd - a.gainUsd);
}

/** Words for a score, shared by the page, Telegram and X. */
export function levelOf(score: number): "Very suspicious" | "Suspicious" | "Worth a look" {
  if (score >= 10) return "Very suspicious";
  if (score >= 6) return "Suspicious";
  return "Worth a look";
}
