/**
 * Checks a devnet SOL payment (Solana Pay style) from a jsonParsed getTransaction result.
 * Pure function, no network, so it can be unit tested.
 */

type ParsedKey = { pubkey: string; signer?: boolean; writable?: boolean };
type ParsedIx = { program?: string; programId?: string; parsed?: { type?: string; info?: { source?: string; destination?: string; lamports?: number } } };

export type ParsedTx = {
  blockTime?: number | null;
  meta?: { err?: unknown; preBalances?: number[]; postBalances?: number[] } | null;
  transaction?: { message?: { accountKeys?: ParsedKey[]; instructions?: ParsedIx[] } };
};

export type Expected = { payer: string; treasury: string; lamports: number; reference: string; notBefore: number };

export type VerifyResult = { ok: true } | { ok: false; reason: string };

const SYSTEM_PROGRAM = "11111111111111111111111111111111";

export function verifyPayment(tx: ParsedTx | null | undefined, exp: Expected): VerifyResult {
  if (!tx) return { ok: false, reason: "not_found" };
  if (!tx.meta) return { ok: false, reason: "no_meta" };
  if (tx.meta.err) return { ok: false, reason: "failed_on_chain" };

  const keys = tx.transaction?.message?.accountKeys ?? [];
  const idx = (a: string) => keys.findIndex((k) => k.pubkey === a);

  const payerIdx = idx(exp.payer);
  if (payerIdx < 0 || !keys[payerIdx].signer) return { ok: false, reason: "payer_not_signer" };
  if (idx(exp.reference) < 0) return { ok: false, reason: "missing_reference" };
  if (tx.blockTime && tx.blockTime * 1000 < exp.notBefore) return { ok: false, reason: "too_old" };

  const transfer = (tx.transaction?.message?.instructions ?? []).find(
    (ix) =>
      (ix.programId === SYSTEM_PROGRAM || ix.program === "system") &&
      ix.parsed?.type === "transfer" &&
      ix.parsed.info?.source === exp.payer &&
      ix.parsed.info?.destination === exp.treasury,
  );
  if (!transfer) return { ok: false, reason: "no_transfer" };
  if ((transfer.parsed?.info?.lamports ?? 0) < exp.lamports) return { ok: false, reason: "amount_too_low" };

  // Double-check with balances: the treasury must really have received the amount.
  const t = idx(exp.treasury);
  const pre = tx.meta.preBalances?.[t];
  const post = tx.meta.postBalances?.[t];
  if (t < 0 || pre === undefined || post === undefined || post - pre < exp.lamports) return { ok: false, reason: "balance_not_received" };

  return { ok: true };
}
