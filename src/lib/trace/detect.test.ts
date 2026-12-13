import { test } from "node:test";
import assert from "node:assert/strict";
import { levelOf, rankSigners, scoreTx } from "./detect";
import { SOL, type TxSummary } from "./parse";

const ATTACKER = "7FLVBYpdyw8oXjzRSjAGKwfzumE5GjY6y9WM5xqMFoXE";
const BOT = "911HQ8hUnHmD6ZtB1BN6CfY6E8xVKeWzVFi8nAZ72u2b";
const POOL = "4PLea6xQ8sBc27DteaYeD5nq2X5XANathWLGVS1iV3uc";
const VAULT = "HYEXCHtHkBagdStcJCp3xbbb9B7sdMdWXFNj6mdsG4hn";
const HYLOSOL = "hy1oXYgrBW6PVcJ4s6s2FKavRdwgWTXdfE69AxT7kPT";

const price = (a: string) => (a === SOL ? 150 : a === HYLOSOL ? 70 : null);
const symbol = (a: string) => (a === HYLOSOL ? "hyloSOL" : "SOL");
const sum = (o: Partial<TxSummary> & { deltas: TxSummary["deltas"] }): TxSummary => ({ signature: "sig" + Math.random(), time: 1_797_027_379, failed: false, feePayer: ATTACKER, programs: [], flashLoan: false, ...o });

test("a fair swap is not suspicious: the pool gives one token and gets another", () => {
  const t = scoreTx(sum({ feePayer: BOT, deltas: [ { owner: BOT, asset: SOL, amount: -1000 }, { owner: BOT, asset: HYLOSOL, amount: 2142 }, { owner: POOL, asset: SOL, amount: 1000 }, { owner: POOL, asset: HYLOSOL, amount: -2142 } ] }), price, symbol);
  assert.equal(t.outUsd < 1, true);
  assert.equal(t.score, 0);
  assert.equal(t.movedUsd, 150_000);
});

test("an exploit scores high: flash loan, the others lose, the signer gains, tokens are minted", () => {
  const t = scoreTx(sum({ flashLoan: true, deltas: [ { owner: ATTACKER, asset: SOL, amount: 5000 }, { owner: VAULT, asset: SOL, amount: -9000 }, { owner: POOL, asset: HYLOSOL, amount: 3457 } ] }), price, symbol);
  assert.ok(t.reasons.includes("flash loan"));
  assert.ok(t.reasons.some((r) => r.startsWith("others lost")));
  assert.ok(t.reasons.some((r) => r.includes("new hyloSOL minted")));
  assert.equal(t.score, 3 + 5 + 3 + 4);
  assert.equal(levelOf(t.score), "Very suspicious");
});

test("a bot repeating flash loans scores each reason once, below the attacker", () => {
  const bot = Array.from({ length: 10 }, () => scoreTx(sum({ feePayer: BOT, flashLoan: true, deltas: [{ owner: BOT, asset: SOL, amount: 0.1 }] }), price, symbol));
  const hit = scoreTx(sum({ flashLoan: true, deltas: [ { owner: ATTACKER, asset: SOL, amount: 5000 }, { owner: VAULT, asset: SOL, amount: -9000 } ] }), price, symbol);
  const ranked = rankSigners([...bot, hit]);
  assert.equal(ranked[0].address, ATTACKER);
  const b = ranked.find((r) => r.address === BOT)!;
  assert.equal(b.score, 3);
  assert.equal(b.txs, 10);
  assert.equal(levelOf(b.score), "Worth a look");
});

test("repeated failed attempts add to a wallet's score", () => {
  const tries = Array.from({ length: 4 }, () => scoreTx(sum({ feePayer: BOT, failed: true, flashLoan: true, deltas: [] }), price, symbol));
  const [r] = rankSigners(tries);
  assert.equal(r.failed, 4);
  assert.equal(r.score, 5);
  assert.ok(r.reasons.includes("4 failed attempts"));
});
