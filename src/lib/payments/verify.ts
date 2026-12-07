/**
 * Checks a devnet USDC payment (Solana Pay style) from a jsonParsed getTransaction result.
 * Pure function, no network, so it can be unit tested.
 */

import { SPL_TOKEN_PROGRAM, USDC_DECIMALS } from "./usdc";

type ParsedKey = { pubkey: string; signer?: boolean; writable?: boolean };
type TransferInfo = {
  source?: string;
  destination?: string;
  mint?: string;
  authority?: string;
  multisigAuthority?: string;
  signers?: string[];
  tokenAmount?: { amount?: string; decimals?: number };
};
type ParsedIx = { program?: string; programId?: string; parsed?: { type?: string; info?: TransferInfo } };
type TokenBalance = { accountIndex?: number; mint?: string; owner?: string; programId?: string; uiTokenAmount?: { amount?: string; decimals?: number } };

export type ParsedTx = {
  blockTime?: number | null;
  meta?: { err?: unknown; preTokenBalances?: TokenBalance[] | null; postTokenBalances?: TokenBalance[] | null } | null;
  transaction?: { message?: { accountKeys?: ParsedKey[]; instructions?: ParsedIx[] } };
};

/** treasuryAta is the treasury's USDC token account, derived on the server from treasury and mint. */
export type Expected = { payer: string; treasury: string; treasuryAta: string; mint: string; amount: bigint; reference: string; notBefore: number };

export type VerifyResult = { ok: true } | { ok: false; reason: string };

/** Token amounts are decimal strings of base units; anything else counts as unreadable. */
function units(v: unknown): bigint | null {
  return typeof v === "string" && /^\d{1,30}$/.test(v) ? BigInt(v) : null;
}

export function verifyPayment(tx: ParsedTx | null | undefined, exp: Expected): VerifyResult {
  if (!tx) return { ok: false, reason: "not_found" };
  if (!tx.meta) return { ok: false, reason: "no_meta" };
  if (tx.meta.err) return { ok: false, reason: "failed_on_chain" };
  if (exp.amount <= BigInt(0) || exp.payer === exp.treasury) return { ok: false, reason: "bad_input" };

  const keys = tx.transaction?.message?.accountKeys ?? [];
  const idx = (a: string) => keys.findIndex((k) => k.pubkey === a);

  const payerIdx = idx(exp.payer);
  if (payerIdx < 0 || !keys[payerIdx].signer) return { ok: false, reason: "payer_not_signer" };
  if (idx(exp.reference) < 0) return { ok: false, reason: "missing_reference" };
  if (tx.blockTime && tx.blockTime * 1000 < exp.notBefore) return { ok: false, reason: "too_old" };

  // The Solana Pay reference rides as an extra account on the transfer, and the RPC parser then reports it as
  // "multisigAuthority" + "signers". Accept exactly that shape (payer as authority, reference as the only extra
  // account) or a plain "authority". The payer signed the transaction, so it is a key holder, never a multisig.
  const signedByPayer = (info: TransferInfo) =>
    (info.authority === exp.payer && info.multisigAuthority === undefined && info.signers === undefined) ||
    (info.authority === undefined && info.multisigAuthority === exp.payer && Array.isArray(info.signers) && info.signers.length === 1 && info.signers[0] === exp.reference);

  // A top-level transferChecked of the right mint, signed by the payer, into the treasury's USDC account.
  const transfer = (tx.transaction?.message?.instructions ?? []).find((ix) => {
    const info = ix.parsed?.info;
    return (
      ix.programId === SPL_TOKEN_PROGRAM &&
      ix.parsed?.type === "transferChecked" &&
      info?.mint === exp.mint &&
      info.destination === exp.treasuryAta &&
      info.source !== exp.treasuryAta &&
      signedByPayer(info) &&
      info.tokenAmount?.decimals === USDC_DECIMALS
    );
  });
  if (!transfer) return { ok: false, reason: "no_transfer" };
  const sent = units(transfer.parsed?.info?.tokenAmount?.amount);
  if (sent === null || sent < exp.amount) return { ok: false, reason: "amount_too_low" };

  // Double-check with token balances: the treasury's USDC account must really have grown by the amount.
  const t = idx(exp.treasuryAta);
  if (t < 0) return { ok: false, reason: "balance_not_received" };
  const match = (b: TokenBalance) =>
    b.accountIndex === t && b.mint === exp.mint && b.owner === exp.treasury && (b.programId === undefined || b.programId === SPL_TOKEN_PROGRAM);
  const post = tx.meta.postTokenBalances?.find(match);
  const preEntry = tx.meta.preTokenBalances?.find(match);
  const postAmount = units(post?.uiTokenAmount?.amount);
  // No pre entry means the account was created in this transaction, so it started at zero.
  const preAmount = preEntry ? units(preEntry.uiTokenAmount?.amount) : BigInt(0);
  if (postAmount === null || preAmount === null || postAmount - preAmount < exp.amount) return { ok: false, reason: "balance_not_received" };

  return { ok: true };
}
