/**
 * Gumshoe risk score.
 *
 * Pure function: numbers in, score and plain-language reasons out.
 * Every reason is built only from a value that came from real data.
 * When a value is missing, we say so instead of guessing.
 *
 * Score starts at 100 and loses points per risk factor. Floor 0.
 *   0-39  HIGH RISK
 *  40-69  CAUTION
 *  70-100 LOOKS OK
 */

import type { FundingSummary } from "../solana/funding-parse";

export type RiskLevel = "HIGH_RISK" | "CAUTION" | "LOOKS_OK";
export type ReasonTone = "bad" | "warn" | "good" | "unknown";

export interface RiskInput {
  /** % of supply held by the 10 largest wallets (0-100). */
  top10HolderPct: number | null;
  /** % held by the 3 largest wallets (0-100). */
  top3HolderPct: number | null;
  /** true = creator can still mint new tokens. */
  mintAuthority: boolean | null;
  /** true = creator can freeze wallets. */
  freezeAuthority: boolean | null;
  /** true / false / null (unknown). */
  honeypot: boolean | null;
  /** Total USD in all pools. */
  liquidityUsd: number | null;
  /** USD in the largest pool. */
  topPoolLiquidityUsd: number | null;
  /** Hours since the oldest known pool was created. */
  poolAgeHours: number | null;
  /** 24h buy and sell counts across pools. */
  buys24h: number | null;
  sells24h: number | null;
  /** 24h volume in USD. */
  volume24hUsd: number | null;
  /** 24h price change in % (largest pool). */
  priceChange24hPct: number | null;
  /** Number of news articles in the last 7 days, null if we cannot check. */
  recentNewsCount: number | null;
  /** Who funded the largest wallets. Undefined or null when not traced. */
  funding?: FundingSummary | null;
}

export interface RiskReason {
  factor: string;
  tone: ReasonTone;
  text: string;
  /** Points taken away by this factor. */
  penalty: number;
}

export interface RiskResult {
  score: number;
  level: RiskLevel;
  /** Most important reasons first. */
  reasons: RiskReason[];
  summary: string;
}

/** All weights in one place so they are easy to review and tune. */
export const WEIGHTS = {
  honeypot: 60,
  honeypotCap: 15,
  mintAuthority: 25,
  freezeAuthority: 20,
  unknownAuthority: 10,
  /** Without knowing creator powers we never say LOOKS OK. */
  unknownAuthorityCap: 69,
  holders: { over80: 25, over60: 18, over40: 10, over25: 4 },
  liquidity: { under10k: 25, under50k: 15, under250k: 7 },
  age: { under24h: 15, under7d: 8, under30d: 3 },
  sellPressure: { over65: 10, over55: 4, minTrades: 50 },
  noTrading: 10,
  /** Wallets funded by one source. Needs at least minWithFunder traced funders to judge. */
  funding: { group3: 15, group2: 5, busyBig: 10, busyBigMin: 5, busyGroup: 4, minWithFunder: 3 },
  /** Share of traced wallets first used in the last week. */
  fresh: { minCount: 3, minShare: 0.4, penalty: 6 },
  activity: { deadVolumeUsd: 1_000, deadTrades: 10, dead: 20, lowVolumeUsd: 10_000, low: 8 },
  pumpNoNews: { pct: 50, penalty: 5 },
} as const;

/** Sell size used for the "can you sell?" estimate. */
export const SAMPLE_SELL_USD = 500;

/**
 * Rough price move when selling `sellUsd` into a constant-product pool holding `poolUsd`
 * (half of it on the token side). Concentrated-liquidity pools can differ, so we always
 * call this "about".
 */
export function estimateSellImpactPct(poolUsd: number, sellUsd = SAMPLE_SELL_USD): number {
  if (poolUsd <= 0) return 100;
  const tokenSide = poolUsd / 2;
  const ratio = tokenSide / (tokenSide + sellUsd);
  return (1 - ratio * ratio) * 100;
}

export function levelFor(score: number): RiskLevel {
  if (score < 40) return "HIGH_RISK";
  if (score < 70) return "CAUTION";
  return "LOOKS_OK";
}

export const LEVEL_LABEL: Record<RiskLevel, string> = {
  HIGH_RISK: "HIGH RISK",
  CAUTION: "CAUTION",
  LOOKS_OK: "LOOKS OK",
};

export function formatUsd(n: number): string {
  if (n >= 1e9) return `$${(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  if (n >= 1e4) return `$${Math.round(n / 1e3)}K`;
  return `$${Math.round(n).toLocaleString("en-US")}`;
}

function pct(n: number): string {
  return n >= 10 ? `${Math.round(n)}%` : `${n.toFixed(1)}%`;
}

function ageText(hours: number): string {
  if (hours < 1) return "less than an hour ago";
  if (hours < 48) return `${Math.round(hours)} hours ago`;
  const days = Math.round(hours / 24);
  if (days < 60) return `${days} days ago`;
  const months = Math.round(days / 30);
  if (months < 24) return `${months} months ago`;
  return `${Math.round(days / 365)} years ago`;
}

export function scoreToken(input: RiskInput): RiskResult {
  const reasons: RiskReason[] = [];
  const add = (factor: string, tone: ReasonTone, text: string, penalty = 0) =>
    reasons.push({ factor, tone, text, penalty });

  // 1. Honeypot: you can buy but cannot sell.
  if (input.honeypot === true) {
    add("honeypot", "bad", "This token is flagged as a honeypot. People may be able to buy but not sell.", WEIGHTS.honeypot);
  }

  // 2. Creator powers.
  if (input.mintAuthority === true) {
    add("mint", "bad", "The creator can still print more tokens. Mint authority is on.", WEIGHTS.mintAuthority);
  } else if (input.mintAuthority === false) {
    add("mint", "good", "Nobody can print more tokens. Mint authority is off.");
  } else {
    add("mint", "unknown", "We could not check if the creator can print more tokens.", WEIGHTS.unknownAuthority);
  }

  if (input.freezeAuthority === true) {
    add("freeze", "bad", "The creator can freeze wallets, so you might not be able to move or sell.", WEIGHTS.freezeAuthority);
  } else if (input.freezeAuthority === false) {
    add("freeze", "good", "Nobody can freeze your tokens. Freeze authority is off.");
  } else {
    add("freeze", "unknown", "We could not check if the creator can freeze wallets.", WEIGHTS.unknownAuthority);
  }

  // 3. Holder concentration.
  if (input.top10HolderPct !== null) {
    const p = input.top10HolderPct;
    const h = WEIGHTS.holders;
    const penalty = p > 80 ? h.over80 : p > 60 ? h.over60 : p > 40 ? h.over40 : p > 25 ? h.over25 : 0;
    const lead =
      input.top3HolderPct !== null && input.top3HolderPct >= 30
        ? `3 wallets own ${pct(input.top3HolderPct)}.`
        : `The 10 largest wallets own ${pct(p)}.`;
    if (penalty >= h.over60) add("holders", "bad", `${lead} If they sell, the price can crash.`, penalty);
    else if (penalty > 0) add("holders", "warn", `${lead} A few big sellers could move the price.`, penalty);
    else add("holders", "good", `Ownership is spread out. The 10 largest wallets own ${pct(p)}.`);
  } else {
    add("holders", "unknown", "We could not see who holds this token.");
  }

  // 4. Liquidity and the cost of selling.
  if (input.liquidityUsd !== null) {
    const liq = input.liquidityUsd;
    const l = WEIGHTS.liquidity;
    const penalty = liq < 10_000 ? l.under10k : liq < 50_000 ? l.under50k : liq < 250_000 ? l.under250k : 0;
    const impact = estimateSellImpactPct(input.topPoolLiquidityUsd ?? liq);
    const impactText =
      impact >= 1
        ? ` Selling $${SAMPLE_SELL_USD} would move the price about ${pct(impact)}.`
        : ` Selling $${SAMPLE_SELL_USD} would barely move the price.`;
    if (penalty >= l.under50k) add("liquidity", "bad", `Very little money in the pool (${formatUsd(liq)}).${impactText}`, penalty);
    else if (penalty > 0) add("liquidity", "warn", `Not much money in the pool (${formatUsd(liq)}).${impactText}`, penalty);
    else add("liquidity", "good", `Deep pool (${formatUsd(liq)}).${impactText}`);
  } else {
    add("liquidity", "unknown", "We could not find a trading pool for this token.", WEIGHTS.liquidity.under10k);
  }

  // 5. Age.
  if (input.poolAgeHours !== null) {
    const a = input.poolAgeHours;
    const w = WEIGHTS.age;
    const penalty = a < 24 ? w.under24h : a < 24 * 7 ? w.under7d : a < 24 * 30 ? w.under30d : 0;
    const text = `Trading started ${ageText(a)}.`;
    if (penalty >= w.under24h) add("age", "bad", `${text} Brand-new tokens are the riskiest.`, penalty);
    else if (penalty > 0) add("age", "warn", `${text} It has little history.`, penalty);
    else add("age", "good", `${text}`);
  }

  // 6. Activity: a token almost nobody trades is hard to sell and easy to manipulate.
  {
    const a = WEIGHTS.activity;
    const trades = input.buys24h !== null && input.sells24h !== null ? input.buys24h + input.sells24h : null;
    const vol = input.volume24hUsd;
    if (vol !== null && trades !== null && trades > 0 && (vol < a.deadVolumeUsd || trades < a.deadTrades)) {
      add("activity", "bad", `Almost nobody trades this token: ${trades.toLocaleString("en-US")} trade${trades === 1 ? "" : "s"} and ${formatUsd(vol)} in the last 24h.`, a.dead);
    } else if (vol !== null && vol < a.lowVolumeUsd && (trades === null || trades > 0)) {
      add("activity", "warn", `Low trading: only ${formatUsd(vol)} traded in the last 24h.`, a.low);
    }
  }

  // 7. Sell pressure.
  if (input.buys24h !== null && input.sells24h !== null) {
    const total = input.buys24h + input.sells24h;
    if (total === 0) {
      add("trading", "bad", "Nobody traded this token in the last 24 hours.", WEIGHTS.noTrading);
    } else if (total >= WEIGHTS.sellPressure.minTrades) {
      const sellShare = (input.sells24h / total) * 100;
      if (sellShare > 65) {
        add("trading", "bad", `More people are selling than buying. ${pct(sellShare)} of trades in the last 24h were sells.`, WEIGHTS.sellPressure.over65);
      } else if (sellShare > 55) {
        add("trading", "warn", `Slightly more sells than buys. ${pct(sellShare)} of trades in the last 24h were sells.`, WEIGHTS.sellPressure.over55);
      } else {
        add("trading", "good", `Buying and selling look balanced (${total.toLocaleString("en-US")} trades in 24h).`);
      }
    }
  }

  // 8. Who funded the largest wallets (and the first buyers of a brand-new pool).
  const f = input.funding;
  if (f && f.attempted > 0) {
    const w = WEIGHTS.funding;
    const who = f.earlyBuyers > 0 ? "top holders and first buyers" : "top holders";
    if (f.largestGroup >= 3) {
      add("funding", "bad", `${f.largestGroup} of the ${who} got their first SOL from the same wallet. One person may control them.`, w.group3);
    } else if (f.largestGroup === 2) {
      add("funding", "warn", `2 of the ${who} got their first SOL from the same wallet.`, w.group2);
    } else if (f.largestBusyGroup >= w.busyBigMin) {
      add("funding", "bad", `${f.largestBusyGroup} of the ${who} got their first SOL from the same very busy wallet. Exchanges do that, but so do bot farms.`, w.busyBig);
    } else if (f.largestBusyGroup >= 3) {
      add("funding", "warn", `${f.largestBusyGroup} of the ${who} got their first SOL from the same very busy wallet, an exchange or a bot.`, w.busyGroup);
    } else if (f.withFunder >= w.minWithFunder) {
      add("funding", "good", `The ${f.withFunder} ${who} we traced got their first SOL from different wallets.`);
    } else if (!f.complete) {
      add("funding", "unknown", `We have not finished tracing who funded the ${who} yet. Check again in a minute.`);
    } else {
      add("funding", "unknown", `We could trace who funded only ${f.withFunder} of ${f.attempted} ${who}. Most are too active to trace.`);
    }
    const fr = WEIGHTS.fresh;
    if (f.traced > 0 && f.freshWallets >= fr.minCount && f.freshWallets / f.traced >= fr.minShare) {
      add("fresh", "warn", `${f.freshWallets} of the ${who} are brand-new wallets, first used this week.`, fr.penalty);
    }
  }

  // 9. Big pump with no news.
  if (
    input.priceChange24hPct !== null &&
    input.priceChange24hPct >= WEIGHTS.pumpNoNews.pct &&
    input.recentNewsCount === 0
  ) {
    add(
      "news",
      "warn",
      `Price is up ${pct(input.priceChange24hPct)} in 24h, but there is no news about it this week.`,
      WEIGHTS.pumpNoNews.penalty,
    );
  }

  const totalPenalty = reasons.reduce((s, r) => s + r.penalty, 0);
  let score = Math.max(0, Math.min(100, Math.round(100 - totalPenalty)));
  // A honeypot is always HIGH RISK, whatever else looks fine.
  if (input.honeypot === true) score = Math.min(score, WEIGHTS.honeypotCap);
  if (input.mintAuthority === null || input.freezeAuthority === null) score = Math.min(score, WEIGHTS.unknownAuthorityCap);
  const level = levelFor(score);

  const toneRank: Record<ReasonTone, number> = { bad: 0, warn: 1, unknown: 2, good: 3 };
  reasons.sort((a, b) => toneRank[a.tone] - toneRank[b.tone] || b.penalty - a.penalty);

  return { score, level, reasons, summary: buildSummary(level, reasons) };
}

function buildSummary(level: RiskLevel, reasons: RiskReason[]): string {
  const bad = reasons.filter((r) => r.tone === "bad").map((r) => r.factor);
  const phrases: Record<string, string> = {
    honeypot: "it may be impossible to sell",
    mint: "the creator can still mint more",
    freeze: "the creator can freeze wallets",
    holders: "a few wallets control most of the supply",
    liquidity: "the pool is too small to sell safely",
    age: "it is brand new",
    trading: "sellers outnumber buyers",
    activity: "almost nobody trades it",
    funding: "several big wallets were funded by the same source",
  };
  const parts = bad.map((f) => phrases[f]).filter(Boolean).slice(0, 3);
  if (level === "HIGH_RISK") {
    return parts.length
      ? `In short: ${joinList(parts)}. Buying now is a gamble.`
      : "In short: several warning signs add up. Buying now is a gamble.";
  }
  if (level === "CAUTION") {
    return parts.length
      ? `In short: some warning signs: ${joinList(parts)}. Only risk what you can lose.`
      : "In short: no single big red flag, but a few things to watch. Only risk what you can lose.";
  }
  if (reasons.some((r) => r.tone === "unknown")) {
    return "In short: no big red flags, but we could not check everything. OK does not mean it will go up.";
  }
  return "In short: no major red flags in the data. OK does not mean it will go up.";
}

function joinList(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}
