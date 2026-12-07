import assert from "node:assert/strict";
import { test } from "node:test";
import { SPL_TOKEN_PROGRAM, USDC_MINT_DEVNET, usdcToUnits } from "./usdc";
import { verifyPayment, type Expected, type ParsedTx } from "./verify";

const PAYER = "86G2taJciezmXyVpzVMXr33AMUq7gdqNrzWo4gNA29qs";
const PAYER_ATA = "9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM";
const TREASURY = "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU";
const TREASURY_ATA = "3Kz9Q3ZBCwRCbQ8vB8XGfhBQq3ZNvZbXr3YWSnJqZ8Qy";
const REF = "Ref1111111111111111111111111111111111111111";
const FAKE_MINT = "So11111111111111111111111111111111111111112";
const AMOUNT = BigInt(5_000_000);
const exp: Expected = { payer: PAYER, treasury: TREASURY, treasuryAta: TREASURY_ATA, mint: USDC_MINT_DEVNET, amount: AMOUNT, reference: REF, notBefore: 1_700_000_000_000 };

type Opts = {
  amount?: string;
  dest?: string;
  mint?: string;
  authority?: string;
  multisig?: boolean;
  /** Extra accounts after the authority, as the RPC parser reports them ("signers"). */
  extra?: string[];
  decimals?: number;
  type?: string;
  programId?: string;
  ref?: boolean;
  err?: unknown;
  signer?: boolean;
  received?: string;
  preTreasury?: string | null;
  balanceOwner?: string;
  balanceMint?: string;
  blockTime?: number;
};

function tx(o: Opts = {}): ParsedTx {
  const amount = o.amount ?? "5000000";
  const keys = [
    { pubkey: PAYER, signer: o.signer ?? true, writable: true },
    { pubkey: PAYER_ATA, signer: false, writable: true },
    { pubkey: TREASURY_ATA, signer: false, writable: true },
    { pubkey: USDC_MINT_DEVNET, signer: false, writable: false },
    { pubkey: SPL_TOKEN_PROGRAM, signer: false, writable: false },
  ];
  if (o.ref !== false) keys.push({ pubkey: REF, signer: false, writable: false });
  const pre = o.preTreasury === undefined ? "1000000" : o.preTreasury;
  const post = (BigInt(pre ?? "0") + BigInt(o.received ?? amount)).toString();
  const bal = (accountIndex: number, amt: string, owner: string) => ({
    accountIndex,
    mint: o.balanceMint ?? USDC_MINT_DEVNET,
    owner,
    programId: SPL_TOKEN_PROGRAM,
    uiTokenAmount: { amount: amt, decimals: 6 },
  });
  return {
    blockTime: o.blockTime ?? 1_700_000_100,
    meta: {
      err: o.err ?? null,
      preTokenBalances: [bal(1, "20000000", PAYER), ...(pre === null ? [] : [bal(2, pre, o.balanceOwner ?? TREASURY)])],
      postTokenBalances: [bal(1, (BigInt(20_000_000) - BigInt(o.received ?? (/^\d+$/.test(amount) ? amount : "0"))).toString(), PAYER), bal(2, post, o.balanceOwner ?? TREASURY)],
    },
    transaction: {
      message: {
        accountKeys: keys,
        instructions: [
          {
            program: "spl-token",
            programId: o.programId ?? SPL_TOKEN_PROGRAM,
            parsed: {
              type: o.type ?? "transferChecked",
              info: {
                source: PAYER_ATA,
                destination: o.dest ?? TREASURY_ATA,
                mint: o.mint ?? USDC_MINT_DEVNET,
                ...(o.extra ? { multisigAuthority: o.authority ?? PAYER, signers: o.extra } : { authority: o.authority ?? PAYER }),
                ...(o.multisig ? { multisigAuthority: PAYER } : {}),
                tokenAmount: { amount, decimals: o.decimals ?? 6 },
              },
            },
          },
        ],
      },
    },
  };
}

test("USDC prices convert to exact base units", () => {
  assert.equal(usdcToUnits(5), BigInt(5_000_000));
  assert.equal(usdcToUnits(15), BigInt(15_000_000));
  assert.equal(usdcToUnits(0.1), BigInt(100_000));
  assert.throws(() => usdcToUnits(0));
  assert.throws(() => usdcToUnits(Number.NaN));
});

test("valid devnet USDC payment is accepted", () => {
  assert.deepEqual(verifyPayment(tx(), exp), { ok: true });
  // Paying more is fine; a treasury account created in the same transaction starts at zero.
  assert.deepEqual(verifyPayment(tx({ amount: "6000000" }), exp), { ok: true });
  assert.deepEqual(verifyPayment(tx({ preTreasury: null }), exp), { ok: true });
  // How the RPC reports a transfer that carries the reference account.
  assert.deepEqual(verifyPayment(tx({ extra: [REF] }), exp), { ok: true });
});

test("every tampered payment is rejected", () => {
  const cases: [ParsedTx | null, string][] = [
    [null, "not_found"],
    [tx({ err: { InstructionError: [0, "Custom"] } }), "failed_on_chain"],
    [tx({ amount: "4999999" }), "amount_too_low"],
    [tx({ amount: "5e6", received: "5000000" }), "amount_too_low"],
    [tx({ dest: PAYER_ATA }), "no_transfer"],
    [tx({ mint: FAKE_MINT }), "no_transfer"],
    [tx({ authority: TREASURY }), "no_transfer"],
    [tx({ multisig: true }), "no_transfer"],
    [tx({ extra: [REF], authority: TREASURY }), "no_transfer"],
    [tx({ extra: [PAYER_ATA] }), "no_transfer"],
    [tx({ extra: [REF, PAYER_ATA] }), "no_transfer"],
    [tx({ decimals: 9 }), "no_transfer"],
    [tx({ type: "transfer" }), "no_transfer"],
    [tx({ programId: "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb" }), "no_transfer"],
    [tx({ ref: false }), "missing_reference"],
    [tx({ signer: false }), "payer_not_signer"],
    [tx({ received: "1" }), "balance_not_received"],
    [tx({ balanceOwner: PAYER }), "balance_not_received"],
    [tx({ balanceMint: FAKE_MINT }), "balance_not_received"],
    [tx({ blockTime: 1_600_000_000 }), "too_old"],
  ];
  for (const [t, reason] of cases) assert.deepEqual(verifyPayment(t, exp), { ok: false, reason }, reason);
  assert.equal(verifyPayment(tx(), { ...exp, payer: TREASURY }).ok, false);
  assert.equal(verifyPayment(tx(), { ...exp, amount: BigInt(0) }).ok, false);
  assert.equal(verifyPayment(tx(), { ...exp, mint: FAKE_MINT }).ok, false);
});
