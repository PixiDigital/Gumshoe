import { test } from "node:test";
import assert from "node:assert/strict";
import { flowFor, looksLikeSignature, recipientsOf, summarizeTx, totals, usdOf, SOL, type RawTransaction } from "./parse";

const A = "7FLVBYpdyw8oXjzRSjAGKwfzumE5GjY6y9WM5xqMFoXE";
const B = "9cHN1kTfLs1vHtNaVR4vYJ7bpYz6Q6kjv8b2mNnN8Kx1";
const POOL = "4PLea6xQ8sBc27DteaYeD5nq2X5XANathWLGVS1iV3uc";
const RELAY_PROGRAM = "99vQwtBwYtrqqD9YSXbdum3KBdxPAVxYTaQ3cfnJSrN2";
const RELAY_VAULT = "7uTT8Xi5RWXzy7h9XL244GRgEycDYDhLjr3ZyNdXi8pZ";
const BINANCE = "2ojv9BAiHUrvsm9gxDe7fJSzbNZSJcxZvf8dqmWGHG8S";
const USDC = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const WSOL = "So11111111111111111111111111111111111111112";
const SIG = "51S34kQyDsbYHUWDb3TTdxoNoymUVQRPPtHr8hSTFFR8bMqiybCJ7XXHbfrCRheqpUZcUNEEpHUzt5AMonzdzZZz";

type Tok = { i: number; mint: string; owner: string; amount: number; decimals?: number };

function tx(o: { keys: string[]; pre: number[]; post: number[]; fee?: number; preTok?: Tok[]; postTok?: Tok[]; logs?: string[]; err?: unknown }): RawTransaction {
  const tok = (t: Tok) => ({ accountIndex: t.i, mint: t.mint, owner: t.owner, uiTokenAmount: { amount: String(Math.round(t.amount * 10 ** (t.decimals ?? 6))), decimals: t.decimals ?? 6 } });
  return {
    blockTime: 1_765_490_000,
    meta: { err: o.err ?? null, fee: o.fee ?? 5000, preBalances: o.pre, postBalances: o.post, preTokenBalances: (o.preTok ?? []).map(tok), postTokenBalances: (o.postTok ?? []).map(tok), logMessages: o.logs ?? [] },
    transaction: { message: { accountKeys: o.keys.map((pubkey) => ({ pubkey })) } },
  };
}

test("a bridge deposit is read as money leaving Solana, the fee is not a transfer", () => {
  const t = tx({
    keys: [A, RELAY_PROGRAM, RELAY_VAULT],
    pre: [3_000_000_010_000, 1, 0],
    post: [5_000, 1, 3_000_000_000_000],
    fee: 5_000,
    logs: [`Program ${RELAY_PROGRAM} invoke [1]`, "Program log: Instruction: DepositNative", "Program 11111111111111111111111111111111 invoke [2]"],
  });
  const s = summarizeTx(t, SIG)!;
  assert.deepEqual(s.programs, [RELAY_PROGRAM]);
  const f = flowFor(s, A)!;
  assert.equal(f.kind, "bridge");
  assert.equal(f.sent[0].asset, SOL);
  assert.equal(Math.round(f.sent[0].amount), 3000);
  assert.equal(f.to[0].owner, RELAY_VAULT);
  assert.deepEqual(f.via, ["Relay bridge"]);
});

test("a token transfer names the recipient, and token-account rent is ignored", () => {
  const t = tx({
    keys: [A, "ataA111111111111111111111111111111111111111", "ataB111111111111111111111111111111111111111"],
    pre: [1_000_000_000, 2_039_280, 0],
    post: [1_000_000_000 - 2_039_280 - 5_000, 2_039_280, 2_039_280],
    preTok: [{ i: 1, mint: USDC, owner: A, amount: 1000 }],
    postTok: [
      { i: 1, mint: USDC, owner: A, amount: 400 },
      { i: 2, mint: USDC, owner: B, amount: 600 },
    ],
  });
  const f = flowFor(summarizeTx(t, SIG)!, A)!;
  assert.equal(f.kind, "send");
  assert.deepEqual(f.sent, [{ asset: USDC, amount: 600 }]);
  assert.deepEqual(f.to, [{ owner: B, asset: USDC, amount: 600 }]);
});

test("a swap stays with the wallet and is not counted as sending money away", () => {
  const t = tx({
    keys: [A, "ataA111111111111111111111111111111111111111", "wsolA11111111111111111111111111111111111111", "vault1111111111111111111111111111111111111", "vault2111111111111111111111111111111111111"],
    pre: [500_000_000, 2_039_280, 2_039_280, 0, 0],
    post: [495_000_000 - 5_000 + 5_000, 2_039_280, 2_039_280, 0, 0],
    preTok: [
      { i: 1, mint: USDC, owner: A, amount: 1000 },
      { i: 2, mint: WSOL, owner: A, amount: 0, decimals: 9 },
      { i: 3, mint: USDC, owner: POOL, amount: 50_000 },
      { i: 4, mint: WSOL, owner: POOL, amount: 400, decimals: 9 },
    ],
    postTok: [
      { i: 1, mint: USDC, owner: A, amount: 0 },
      { i: 2, mint: WSOL, owner: A, amount: 7.5, decimals: 9 },
      { i: 3, mint: USDC, owner: POOL, amount: 51_000 },
      { i: 4, mint: WSOL, owner: POOL, amount: 392.5, decimals: 9 },
    ],
    logs: ["Program JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4 invoke [1]"],
  });
  const f = flowFor(summarizeTx(t, SIG)!, A)!;
  assert.equal(f.kind, "swap");
  assert.deepEqual(f.via, ["Jupiter"]);
  assert.equal(recipientsOf([f]).length, 0);
  assert.deepEqual(
    f.received.map((r) => r.asset),
    [SOL],
  );
});

test("a swap that ends in a bridge counts as money leaving through the bridge, not as payments to pools", () => {
  const t = tx({
    keys: [A, "wsolA11111111111111111111111111111111111111", "vault1111111111111111111111111111111111111"],
    pre: [1_500_000_010_000, 2_039_280, 2_039_280],
    post: [5_000, 2_039_280, 2_039_280],
    preTok: [{ i: 2, mint: WSOL, owner: POOL, amount: 0, decimals: 9 }],
    postTok: [{ i: 2, mint: WSOL, owner: POOL, amount: 1500, decimals: 9 }],
    logs: ["Program JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4 invoke [1]", `Program ${RELAY_PROGRAM} invoke [1]`],
  });
  const f = flowFor(summarizeTx(t, SIG)!, A)!;
  assert.equal(f.kind, "bridge");
  assert.deepEqual(f.to.map((d) => d.owner), [RELAY_PROGRAM]);
  assert.equal(recipientsOf([f])[0].label?.name, "Relay bridge");
});

test("flash loans are flagged and failed transactions are skipped", () => {
  const flash = summarizeTx(tx({ keys: [A], pre: [1e9], post: [1e9 - 5000], logs: ["Program log: Instruction: FlashBorrowReserveLiquidity"] }), SIG)!;
  assert.equal(flash.flashLoan, true);
  const failed = summarizeTx(tx({ keys: [A, B], pre: [2e9, 0], post: [1e9, 1e9], err: { InstructionError: [0, "Custom"] } }), SIG)!;
  assert.equal(flowFor(failed, A), null);
});

test("recipients are summed and labelled, totals and USD add up", () => {
  const send = (to: string, sol: number, time: number) =>
    flowFor({ ...summarizeTx(tx({ keys: [A, to], pre: [sol * 1e9 + 5000, 0], post: [0, sol * 1e9] }), SIG)!, time }, A)!;
  const flows = [send(BINANCE, 10, 100), send(BINANCE, 5, 200), send(B, 1, 150)];
  const rec = recipientsOf(flows);
  const binance = rec.find((r) => r.address === BINANCE)!;
  assert.equal(binance.label?.name, "Binance");
  assert.equal(binance.label?.kind, "exchange");
  assert.equal(binance.txCount, 2);
  assert.equal(Math.round(binance.amounts[0].amount), 15);
  assert.deepEqual([binance.firstTime, binance.lastTime], [100, 200]);
  const all = totals(rec.map((r) => r.amounts));
  assert.equal(Math.round(all[0].amount), 16);
  assert.equal(usdOf(all, (a) => (a === SOL ? 100 : null)), all[0].amount * 100);
});

test("signatures and addresses are told apart", () => {
  assert.equal(looksLikeSignature(SIG), true);
  assert.equal(looksLikeSignature(A), false);
});
