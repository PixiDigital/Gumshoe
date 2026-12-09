import { test } from "node:test";
import assert from "node:assert/strict";
import { funderFromTransaction, groupByFunder, isFresh, summarize, type ParsedTransaction, type TracedWallet, type WalletFunding } from "./funding-parse";
import { scoreToken, type RiskInput } from "../risk/score";

const W = "9cHN1kTfLs1vHtNaVR4vYJ7bpYz6Q6kjv8b2mNnN8Kx1";
const F = "EfEaoSTFya5j6u3up17N1EYEwsnnrqYeHz8xbvWwEfbJ";
const X = "4PLea6xQ8sBc27DteaYeD5nq2X5XANathWLGVS1iV3uc";
const SYS = "11111111111111111111111111111111";

function tx(partial: Partial<ParsedTransaction["meta"]> & { instructions?: ParsedTransaction["transaction"]["message"]["instructions"]; keys?: string[] }): ParsedTransaction {
  return {
    blockTime: 1_765_000_000,
    meta: { err: null, preBalances: partial.preBalances, postBalances: partial.postBalances, innerInstructions: partial.innerInstructions ?? [] },
    transaction: { message: { accountKeys: (partial.keys ?? []).map((pubkey) => ({ pubkey })), instructions: partial.instructions ?? [] } },
  };
}

test("system transfer into the wallet names the funder", () => {
  const t = tx({ instructions: [{ program: "system", programId: SYS, parsed: { type: "transfer", info: { source: F, destination: W, lamports: 4_499_893_652 } } }] });
  assert.deepEqual(funderFromTransaction(t, W), { funder: F, lamports: 4_499_893_652 });
});

test("createAccount and inner transfers count, other programs do not", () => {
  const created = tx({ instructions: [{ programId: SYS, parsed: { type: "createAccount", info: { source: F, newAccount: W, lamports: 2_000_000 } } }] });
  assert.equal(funderFromTransaction(created, W)?.funder, F);
  const inner = tx({ innerInstructions: [{ instructions: [{ program: "system", parsed: { type: "transfer", info: { source: X, destination: W, lamports: 5 } } }] }] });
  assert.equal(funderFromTransaction(inner, W)?.funder, X);
  const fake = tx({ instructions: [{ programId: "Fake111111111111111111111111111111111111111", parsed: { type: "transfer", info: { source: X, destination: W, lamports: 5 } } }] });
  assert.equal(funderFromTransaction(fake, W), null);
});

test("outgoing transfers, failed transactions and self transfers are ignored", () => {
  const out = tx({ instructions: [{ programId: SYS, parsed: { type: "transfer", info: { source: W, destination: F, lamports: 9 } } }] });
  assert.equal(funderFromTransaction(out, W), null);
  const failed = tx({ instructions: [{ programId: SYS, parsed: { type: "transfer", info: { source: F, destination: W, lamports: 9 } } }] });
  failed.meta!.err = { InstructionError: [0, "Custom"] };
  assert.equal(funderFromTransaction(failed, W), null);
  const zero = tx({ instructions: [{ programId: SYS, parsed: { type: "transfer", info: { source: F, destination: W, lamports: 0 } } }] });
  assert.equal(funderFromTransaction(zero, W), null);
  assert.equal(funderFromTransaction(null, W), null);
});

test("balance fallback picks the account that paid for what the wallet got", () => {
  const t = tx({ keys: [X, W, F], preBalances: [10_000, 0, 5_000_000], postBalances: [5_000, 2_000_000, 3_000_000] });
  assert.deepEqual(funderFromTransaction(t, W), { funder: F, lamports: 2_000_000 });
  const noGain = tx({ keys: [W, F], preBalances: [10, 10], postBalances: [5, 15] });
  assert.equal(funderFromTransaction(noGain, W), null);
  const mismatched = tx({ keys: [W, F], preBalances: [0], postBalances: [5, 0] });
  assert.equal(funderFromTransaction(mismatched, W), null);
});

const found = (funder: string, firstSeen = 1_700_000_000): WalletFunding => ({ status: "found", funder, lamports: 1e9, fundedAt: firstSeen, signature: "sig", firstSeen });
const wallet = (address: string, funding: WalletFunding | null, role: TracedWallet["role"] = "holder"): TracedWallet => ({ address, role, rank: 1, pct: 1, funding });

test("wallets with the same funder are grouped, a traced funder joins its group", () => {
  const ws = [wallet("A1", found(F)), wallet("A2", found(F)), wallet("A3", found("A1")), wallet("B1", found(X)), wallet("C1", null)];
  const groups = groupByFunder(ws);
  assert.equal(groups.length, 2);
  assert.deepEqual(groups.find((g) => g.funder === F)?.wallets.sort(), ["A1", "A2"]);
  assert.equal(groups.some((g) => g.wallets.includes("B1") || g.wallets.includes("C1")), false);
  const linked = groupByFunder([wallet("A1", found(F)), wallet("A3", found("A1"))]);
  assert.deepEqual(linked[0].wallets.sort(), ["A1", "A3"]);
  assert.equal(groupByFunder(ws, new Set([F])).find((g) => g.funder === F)?.busy, true);
});

test("summary counts groups, busy groups, fresh wallets and completeness", () => {
  const now = 1_800_000_000;
  const ws = [
    wallet("A1", found(F, now - 3600)),
    wallet("A2", found(F, now - 7200)),
    wallet("A3", found(F, now - 86_400)),
    wallet("B1", found(X)),
    wallet("B2", found(X)),
    wallet("O1", { status: "old", funder: null, lamports: null, fundedAt: null, signature: null, firstSeen: null }),
    wallet("N1", null, "early_buyer"),
  ];
  const s = summarize(ws, groupByFunder(ws, new Set([X])), false, now);
  assert.equal(s.attempted, 7);
  assert.equal(s.traced, 6);
  assert.equal(s.withFunder, 5);
  assert.equal(s.largestGroup, 3);
  assert.equal(s.largestBusyGroup, 2);
  assert.equal(s.groups, 2);
  assert.equal(s.freshWallets, 3);
  assert.equal(s.earlyBuyers, 1);
  assert.equal(s.complete, false);
  assert.equal(isFresh(found(F, now - 8 * 86_400), now), false);
});

const base: RiskInput = {
  top10HolderPct: 20, top3HolderPct: 8, mintAuthority: false, freezeAuthority: false, honeypot: false,
  liquidityUsd: 2_000_000, topPoolLiquidityUsd: 1_500_000, poolAgeHours: 9600, buys24h: 900, sells24h: 800,
  volume24hUsd: 3_000_000, priceChange24hPct: 2, recentNewsCount: 3,
};
const summary = (o: Partial<NonNullable<RiskInput["funding"]>>) => ({
  attempted: 10, traced: 10, withFunder: 8, largestGroup: 0, largestBusyGroup: 0, groups: 0, freshWallets: 0, earlyBuyers: 0, complete: true, ...o,
});
const reason = (i: RiskInput, factor: string) => scoreToken(i).reasons.find((r) => r.factor === factor);

test("risk: shared funders lower the score, busy funders only a little", () => {
  assert.equal(reason({ ...base, funding: summary({ largestGroup: 4 }) }, "funding")?.tone, "bad");
  assert.equal(scoreToken({ ...base, funding: summary({ largestGroup: 4 }) }).score, 85);
  assert.equal(reason({ ...base, funding: summary({ largestGroup: 2 }) }, "funding")?.tone, "warn");
  assert.equal(reason({ ...base, funding: summary({ largestBusyGroup: 3 }) }, "funding")?.penalty, 4);
  assert.equal(reason({ ...base, funding: summary({ largestBusyGroup: 7 }) }, "funding")?.tone, "bad");
  assert.equal(reason({ ...base, funding: summary({ largestBusyGroup: 7 }) }, "funding")?.penalty, 10);
  assert.equal(reason({ ...base, funding: summary({}) }, "funding")?.tone, "good");
  const risky = scoreToken({ ...base, liquidityUsd: 5_000, topPoolLiquidityUsd: 5_000, funding: summary({ largestGroup: 4 }) });
  assert.equal(risky.level, "CAUTION");
  assert.match(risky.summary, /funded by the same source/);
});

test("risk: too few traced funders is unknown with no penalty; no trace adds no reason", () => {
  const r = reason({ ...base, funding: summary({ withFunder: 1 }) }, "funding");
  assert.equal(r?.tone, "unknown");
  assert.equal(r?.penalty, 0);
  assert.match(reason({ ...base, funding: summary({ withFunder: 0, complete: false }) }, "funding")!.text, /not finished/);
  assert.equal(reason({ ...base, funding: null }, "funding"), undefined);
  assert.equal(reason(base, "funding"), undefined);
  assert.equal(scoreToken({ ...base, funding: summary({ attempted: 0, traced: 0, withFunder: 0 }) }).score, 100);
});

test("risk: many brand-new wallets is a warning; early buyers change the wording", () => {
  assert.equal(reason({ ...base, funding: summary({ freshWallets: 5 }) }, "fresh")?.tone, "warn");
  assert.equal(reason({ ...base, funding: summary({ freshWallets: 2 }) }, "fresh"), undefined);
  assert.equal(reason({ ...base, funding: summary({ traced: 10, freshWallets: 3 }) }, "fresh"), undefined);
  assert.match(reason({ ...base, funding: summary({ largestGroup: 3, earlyBuyers: 4 }) }, "funding")!.text, /first buyers/);
});
