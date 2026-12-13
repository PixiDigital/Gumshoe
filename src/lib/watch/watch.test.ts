import { test } from "node:test";
import assert from "node:assert/strict";
import { tvlDrops, type Project } from "./projects";
import { matches, type WatchEvent } from "./store";
import { postText, worthPosting } from "./x";

const p = (o: Partial<Project>): Project => ({ slug: "x", name: "X", category: "Lending", tvl: 10_000_000, change1h: 0, change1d: 0, url: null, twitter: null, logo: null, programs: [], ...o });
const ev = (o: Partial<WatchEvent>): WatchEvent => ({ id: "1", kind: "suspect", project: "HYEXCHtHkBagdStcJCp3xbbb9B7sdMdWXFNj6mdsG4hn", projectName: "Hylo", time: 0, level: "Suspicious", score: 7, reasons: ["flash loan", "others lost $1,322,600 net"], signer: "7FLVBYpdyw8oXjzRSjAGKwfzumE5GjY6y9WM5xqMFoXE", signature: null, movedUsd: 50_000, gainUsd: 0, outUsd: 1_322_600, ...o });

test("a sharp TVL drop from at least $1M is a finding, a small or slow one is not", () => {
  assert.equal(tvlDrops([p({ change1h: -25 })]).length, 1);
  assert.equal(tvlDrops([p({ change1d: -60, tvl: 600_000 })])[0].drop, "TVL fell 60% in one day");
  assert.equal(tvlDrops([p({ change1h: -10, change1d: -20 })]).length, 0);
  assert.equal(tvlDrops([p({ change1h: -50, tvl: 200_000 })]).length, 0);
});

test("alerts follow the subscriber's own rules", () => {
  const rules = { minScore: 10, minUsd: 1_000_000, daily: false };
  assert.equal(matches(rules, ev({ score: 7 })), false);
  assert.equal(matches(rules, ev({ score: 12 })), true);
  assert.equal(matches(rules, ev({ kind: "big_move", score: 0, movedUsd: 2_000_000 })), true);
  assert.equal(matches({ minScore: 0, minUsd: 0, daily: true }, ev({ kind: "tvl_drop" })), true);
});

test("only the clearest cases go to X, and the post never calls anyone guilty", () => {
  assert.equal(worthPosting(ev({ score: 7 })), false);
  assert.equal(worthPosting(ev({ score: 14 })), true);
  const text = postText(ev({ score: 14 }));
  assert.ok(text.length <= 280);
  assert.ok(text.includes("not proof"));
  assert.ok(!/attacker|hacker|thief/i.test(text));
});
