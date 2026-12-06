import { test } from "node:test";
import assert from "node:assert/strict";
import { estimateSellImpactPct, levelFor, scoreToken, type RiskInput } from "./score";
import { isSolanaAddress, normaliseQuery } from "../solana/address";

const neutral: RiskInput = {
  top10HolderPct: 20,
  top3HolderPct: 8,
  mintAuthority: false,
  freezeAuthority: false,
  honeypot: false,
  liquidityUsd: 2_000_000,
  topPoolLiquidityUsd: 1_500_000,
  poolAgeHours: 24 * 400,
  buys24h: 900,
  sells24h: 800,
  volume24hUsd: 3_000_000,
  priceChange24hPct: 2,
  recentNewsCount: 3,
};

test("healthy token scores LOOKS OK", () => {
  const r = scoreToken(neutral);
  assert.equal(r.score, 100);
  assert.equal(r.level, "LOOKS_OK");
  assert.ok(r.reasons.every((x) => x.tone === "good"));
});

test("classic rug profile scores HIGH RISK with the worst reasons first", () => {
  const r = scoreToken({
    ...neutral,
    top10HolderPct: 85,
    top3HolderPct: 71,
    mintAuthority: true,
    liquidityUsd: 4200,
    topPoolLiquidityUsd: 4200,
    poolAgeHours: 48,
    buys24h: 132,
    sells24h: 280,
  });
  assert.equal(r.level, "HIGH_RISK");
  assert.equal(r.reasons[0].tone, "bad");
  assert.match(r.reasons.map((x) => x.text).join(" "), /3 wallets own 71%/);
  assert.match(r.summary, /gamble/);
});

test("honeypot alone is enough for HIGH RISK", () => {
  const r = scoreToken({ ...neutral, honeypot: true });
  assert.equal(r.level, "HIGH_RISK");
});

test("missing data is reported, never invented", () => {
  const r = scoreToken({
    ...neutral,
    top10HolderPct: null,
    top3HolderPct: null,
    mintAuthority: null,
    freezeAuthority: null,
  });
  const unknown = r.reasons.filter((x) => x.tone === "unknown");
  assert.equal(unknown.length, 3);
  assert.ok(r.score < 100);
});

test("pump with zero news adds a warning, unknown news does not", () => {
  const pumped = scoreToken({ ...neutral, priceChange24hPct: 120, recentNewsCount: 0 });
  assert.ok(pumped.reasons.some((x) => x.factor === "news"));
  const unknownNews = scoreToken({ ...neutral, priceChange24hPct: 120, recentNewsCount: null });
  assert.ok(!unknownNews.reasons.some((x) => x.factor === "news"));
});

test("score never goes below 0", () => {
  const r = scoreToken({
    top10HolderPct: 99, top3HolderPct: 95, mintAuthority: true, freezeAuthority: true, honeypot: true,
    liquidityUsd: 100, topPoolLiquidityUsd: 100, poolAgeHours: 1, buys24h: 0, sells24h: 0,
    volume24hUsd: 0, priceChange24hPct: 0, recentNewsCount: 0,
  });
  assert.equal(r.score, 0);
});

test("level thresholds", () => {
  assert.equal(levelFor(39), "HIGH_RISK");
  assert.equal(levelFor(40), "CAUTION");
  assert.equal(levelFor(69), "CAUTION");
  assert.equal(levelFor(70), "LOOKS_OK");
});

test("sell impact estimate behaves", () => {
  assert.ok(estimateSellImpactPct(4200) > 30);
  assert.ok(estimateSellImpactPct(10_000_000) < 0.1);
});

test("address validation", () => {
  assert.equal(isSolanaAddress("So11111111111111111111111111111111111111112"), true);
  assert.equal(isSolanaAddress("EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"), true);
  assert.equal(isSolanaAddress("0xdac17f958d2ee523a2206206994597c13d831ec7"), false);
  assert.equal(isSolanaAddress("BONK"), false);
  assert.equal(normaliseQuery("  $bonk "), "bonk");
});

test("dead token can never look OK", () => {
  const r = scoreToken({ ...neutral, buys24h: 1, sells24h: 0, volume24hUsd: 10, liquidityUsd: 24_000, topPoolLiquidityUsd: 24_000 });
  assert.notEqual(r.level, "LOOKS_OK");
  assert.ok(r.reasons.some((x) => x.factor === "activity" && x.tone === "bad"));
});

test("unknown creator powers cap the score below LOOKS OK", () => {
  const r = scoreToken({ ...neutral, mintAuthority: null, freezeAuthority: false });
  assert.ok(r.score <= 69);
});
