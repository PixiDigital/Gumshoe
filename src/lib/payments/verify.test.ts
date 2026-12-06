import assert from "node:assert/strict";
import { test } from "node:test";
import { verifyPayment, type Expected, type ParsedTx } from "./verify";

const PAYER = "86G2taJciezmXyVpzVMXr33AMUq7gdqNrzWo4gNA29qs";
const TREASURY = "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU";
const REF = "Ref1111111111111111111111111111111111111111";
const exp: Expected = { payer: PAYER, treasury: TREASURY, lamports: 50_000_000, reference: REF, notBefore: 1_700_000_000_000 };

function tx(o: { lamports?: number; dest?: string; ref?: boolean; err?: unknown; signer?: boolean; received?: number; blockTime?: number } = {}): ParsedTx {
  const lamports = o.lamports ?? 50_000_000;
  const keys = [
    { pubkey: PAYER, signer: o.signer ?? true, writable: true },
    { pubkey: o.dest ?? TREASURY, signer: false, writable: true },
    { pubkey: "11111111111111111111111111111111", signer: false, writable: false },
  ];
  if (o.ref !== false) keys.push({ pubkey: REF, signer: false, writable: false });
  return {
    blockTime: o.blockTime ?? 1_700_000_100,
    meta: { err: o.err ?? null, preBalances: [1e9, 5e8, 1, 0], postBalances: [1e9 - lamports - 5000, 5e8 + (o.received ?? lamports), 1, 0] },
    transaction: {
      message: {
        accountKeys: keys,
        instructions: [{ program: "system", programId: "11111111111111111111111111111111", parsed: { type: "transfer", info: { source: PAYER, destination: o.dest ?? TREASURY, lamports } } }],
      },
    },
  };
}

test("valid devnet payment is accepted", () => {
  assert.deepEqual(verifyPayment(tx(), exp), { ok: true });
});

test("every tampered payment is rejected", () => {
  const cases: [ParsedTx | null, string][] = [
    [null, "not_found"],
    [tx({ err: { InstructionError: [0, "Custom"] } }), "failed_on_chain"],
    [tx({ lamports: 49_999_999 }), "amount_too_low"],
    [tx({ dest: "So11111111111111111111111111111111111111112" }), "no_transfer"],
    [tx({ ref: false }), "missing_reference"],
    [tx({ signer: false }), "payer_not_signer"],
    [tx({ received: 1 }), "balance_not_received"],
    [tx({ blockTime: 1_600_000_000 }), "too_old"],
  ];
  for (const [t, reason] of cases) assert.deepEqual(verifyPayment(t, exp), { ok: false, reason }, reason);
  assert.equal(verifyPayment(tx(), { ...exp, payer: TREASURY }).ok, false);
});
