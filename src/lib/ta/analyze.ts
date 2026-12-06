/**
 * Turns indicators into a trend score per timeframe, one overall reading and plain-English notes.
 * Pure functions: candles in, numbers and sentences out. This is analysis, not advice.
 */

import { adx, bollinger, ema, fibonacci, last, macd, pivots, prevOf, rsi, supertrend, swings, volumeRatio, type OHLCV } from "./indicators";

export const ANALYSIS_TFS = ["15m", "1H", "4H", "1D", "1W"] as const;
export type AnalysisTf = (typeof ANALYSIS_TFS)[number];

export const MIN_CANDLES = 35;

export type TfReading = {
  tf: AnalysisTf;
  enough: boolean;
  /** -100 (strong down) .. +100 (strong up) */
  score: number;
  close: number;
  rsi: number;
  macdHist: number;
  macdCross: "up" | "down" | null;
  emaTrend: "up" | "down" | "mixed";
  emaCross: "golden" | "death" | null;
  supertrend: 1 | -1 | 0;
  supertrendFlip: boolean;
  adx: number;
  percentB: number;
  squeeze: boolean;
  volumeRatio: number;
};

const clamp = (v: number, lo = -1, hi = 1) => Math.max(lo, Math.min(hi, v));
const fin = (v: number, d = 0) => (Number.isFinite(v) ? v : d);

function crossWithin(a: number[], b: number[], bars: number): "up" | "down" | null {
  for (let k = 0; k < bars; k++) {
    const i = a.length - 1 - k;
    if (i < 1) break;
    const now = a[i] - b[i];
    const before = a[i - 1] - b[i - 1];
    if (!Number.isFinite(now) || !Number.isFinite(before)) continue;
    if (before <= 0 && now > 0) return "up";
    if (before >= 0 && now < 0) return "down";
  }
  return null;
}

export function readTimeframe(tf: AnalysisTf, c: OHLCV[]): TfReading {
  const closes = c.map((x) => x.close);
  const empty: TfReading = {
    tf, enough: false, score: 0, close: fin(last(closes)), rsi: NaN, macdHist: NaN, macdCross: null, emaTrend: "mixed", emaCross: null,
    supertrend: 0, supertrendFlip: false, adx: NaN, percentB: NaN, squeeze: false, volumeRatio: NaN,
  };
  if (c.length < MIN_CANDLES) return empty;

  const e20 = ema(closes, 20);
  const e50 = ema(closes, Math.min(50, c.length - 1));
  const r = rsi(closes);
  const m = macd(closes);
  const bb = bollinger(closes);
  const dx = adx(c);
  const st = supertrend(c);

  const close = last(closes);
  const ema20 = last(e20);
  const ema50 = last(e50);
  const emaTrend: TfReading["emaTrend"] = close > ema20 && ema20 > ema50 ? "up" : close < ema20 && ema20 < ema50 ? "down" : "mixed";
  const emaPart = emaTrend === "up" ? 1 : emaTrend === "down" ? -1 : close > ema20 ? 0.35 : close < ema20 ? -0.35 : 0;

  const hist = last(m.hist);
  const histPrev = prevOf(m.hist);
  const macdPart = clamp((hist > 0 ? 0.5 : hist < 0 ? -0.5 : 0) + (hist > histPrev ? 0.5 : hist < histPrev ? -0.5 : 0));

  const rsiNow = last(r);
  const rsiPart = clamp((fin(rsiNow, 50) - 50) / 25);

  const dir = (last(st.direction) || 0) as 1 | -1 | 0;
  const pb = last(bb.percentB);
  const bbPart = clamp((fin(pb, 0.5) - 0.5) * 2);

  const adxNow = last(dx.adx);
  const strength = 0.6 + 0.4 * Math.min(fin(adxNow) / 40, 1);

  const raw = 0.3 * emaPart + 0.25 * macdPart + 0.15 * rsiPart + 0.2 * dir + 0.1 * bbPart;
  const score = Math.round(clamp(raw * strength) * 100);

  const widths = bb.width.slice(-50).filter(Number.isFinite);
  const squeeze = widths.length >= 30 && last(bb.width) <= Math.min(...widths) * 1.05;

  const stFlip = st.direction.slice(-3).some((d, i, arr) => i > 0 && d !== arr[i - 1] && d !== 0 && arr[i - 1] !== 0);
  const ec = crossWithin(e20, e50, 5);

  return {
    tf, enough: true, score, close, rsi: rsiNow, macdHist: hist, macdCross: crossWithin(m.line, m.signal, 3), emaTrend,
    emaCross: ec === "up" ? "golden" : ec === "down" ? "death" : null, supertrend: dir, supertrendFlip: stFlip, adx: adxNow,
    percentB: pb, squeeze, volumeRatio: volumeRatio(c),
  };
}

export type Level = { label: string; price: number; kind: "support" | "resistance" | "pivot" | "fib"; distancePct: number };

export type Overview = {
  direction: "bullish" | "bearish" | "neutral";
  /** 0..100 share of bullish vs bearish weight, for the direction bar */
  bullPct: number;
  /** 0..10 */
  confidence: number;
  confidenceLabel: "Strong" | "Good" | "Weak" | "No clear setup";
  phase: "Trend continuation" | "Overextended" | "Possible reversal" | "Range";
  aligned: boolean;
  notes: { tone: "up" | "down" | "info"; text: string }[];
  levels: Level[];
  nearestSupport: Level | null;
  nearestResistance: Level | null;
};

const WEIGHTS: Record<AnalysisTf, number> = { "15m": 0.1, "1H": 0.25, "4H": 0.3, "1D": 0.25, "1W": 0.1 };

function pct(price: number, ref: number) {
  return ref > 0 ? ((price - ref) / ref) * 100 : 0;
}

export function overview(readings: TfReading[], series: { h4: OHLCV[]; d1: OHLCV[] }): Overview {
  const ok = readings.filter((r) => r.enough);
  const wsum = ok.reduce((s, r) => s + WEIGHTS[r.tf], 0);
  const avg = wsum ? ok.reduce((s, r) => s + r.score * WEIGHTS[r.tf], 0) / wsum : 0;
  const main = ok.find((r) => r.tf === "4H") ?? ok.find((r) => r.tf === "1H") ?? ok[0];

  const signs = ok.filter((r) => r.tf !== "15m").map((r) => Math.sign(r.score));
  const aligned = signs.length >= 2 && signs.every((s) => s === signs[0] && s !== 0);
  const direction = avg >= 15 ? "bullish" : avg <= -15 ? "bearish" : "neutral";

  let confidence = Math.abs(avg) / 12;
  if (aligned) confidence += 1.5;
  if (main && fin(main.adx) >= 25) confidence += 1;
  if (main && fin(main.volumeRatio) >= 1.5) confidence += 0.5;
  confidence = Math.round(Math.min(10, confidence) * 10) / 10;
  const confidenceLabel = ok.length === 0 ? "No clear setup" : confidence >= 7.5 ? "Strong" : confidence >= 5 ? "Good" : confidence >= 2.5 ? "Weak" : "No clear setup";

  let phase: Overview["phase"] = "Range";
  if (main) {
    const r = fin(main.rsi, 50);
    if ((direction === "bullish" && (r >= 72 || fin(main.percentB, 0.5) > 1)) || (direction === "bearish" && (r <= 28 || fin(main.percentB, 0.5) < 0)))
      phase = "Overextended";
    else if ((direction === "bullish" && main.macdCross === "down") || (direction === "bearish" && main.macdCross === "up") || main.supertrendFlip) phase = "Possible reversal";
    else if (direction !== "neutral") phase = "Trend continuation";
  }

  // Plain-English notes, from the most useful timeframe.
  const notes: Overview["notes"] = [];
  if (main) {
    const t = main.tf;
    const r = main.rsi;
    if (Number.isFinite(r)) {
      if (r >= 70) notes.push({ tone: "down", text: `RSI ${r.toFixed(0)} on ${t}: overbought. Moves this stretched often pause or pull back.` });
      else if (r <= 30) notes.push({ tone: "up", text: `RSI ${r.toFixed(0)} on ${t}: oversold. Sellers may be running out of steam.` });
      else notes.push({ tone: "info", text: `RSI ${r.toFixed(0)} on ${t}: ${r >= 55 ? "buyers have the edge" : r <= 45 ? "sellers have the edge" : "balanced"}.` });
    }
    if (main.macdCross === "up") notes.push({ tone: "up", text: `MACD crossed above its signal line on ${t}: momentum turning up.` });
    if (main.macdCross === "down") notes.push({ tone: "down", text: `MACD crossed below its signal line on ${t}: momentum turning down.` });
    if (main.emaCross === "golden") notes.push({ tone: "up", text: `Golden cross on ${t}: the 20 EMA moved above the 50 EMA.` });
    if (main.emaCross === "death") notes.push({ tone: "down", text: `Death cross on ${t}: the 20 EMA moved below the 50 EMA.` });
    if (main.supertrendFlip) notes.push({ tone: main.supertrend === 1 ? "up" : "down", text: `Supertrend just flipped ${main.supertrend === 1 ? "up" : "down"} on ${t}.` });
    else if (main.supertrend) notes.push({ tone: main.supertrend === 1 ? "up" : "down", text: `Supertrend points ${main.supertrend === 1 ? "up" : "down"} on ${t}.` });
    if (Number.isFinite(main.adx)) notes.push({ tone: "info", text: `ADX ${main.adx.toFixed(0)}: ${main.adx >= 25 ? "a strong trend" : main.adx >= 18 ? "a trend is forming" : "no real trend, price is drifting"}.` });
    if (main.squeeze) notes.push({ tone: "info", text: `Bollinger squeeze on ${t}: price is coiling. A bigger move often follows, in either direction.` });
    if (fin(main.volumeRatio) >= 2) notes.push({ tone: "info", text: `Volume is ${main.volumeRatio.toFixed(1)}x the usual on ${t}: the move has real participation.` });
    else if (Number.isFinite(main.volumeRatio) && main.volumeRatio < 0.5) notes.push({ tone: "info", text: `Volume is light (${main.volumeRatio.toFixed(1)}x the usual) on ${t}.` });
  }
  if (aligned) notes.push({ tone: avg > 0 ? "up" : "down", text: `All main timeframes agree (${avg > 0 ? "up" : "down"}). Agreement makes a reading more reliable.` });

  // Key levels around the current price.
  const price = main?.close ?? 0;
  const levels: Level[] = [];
  const sw = swings(series.h4.slice(-150), 2);
  for (const h of sw.highs) if (h > price) levels.push({ label: "Resistance (4H swing high)", price: h, kind: "resistance", distancePct: pct(h, price) });
  for (const l of sw.lows) if (l < price) levels.push({ label: "Support (4H swing low)", price: l, kind: "support", distancePct: pct(l, price) });
  const prevDay = series.d1.length >= 2 ? series.d1[series.d1.length - 2] : null;
  if (prevDay) {
    const pv = pivots(prevDay);
    for (const [k, v] of Object.entries(pv)) levels.push({ label: `Daily pivot ${k.toUpperCase()}`, price: v, kind: "pivot", distancePct: pct(v, price) });
  }
  const fib = fibonacci(series.d1.slice(-90));
  if (fib) for (const l of fib.levels) levels.push({ label: `Fibonacci ${(l.ratio * 100).toFixed(1)}%`, price: l.price, kind: "fib", distancePct: pct(l.price, price) });

  // Swing levels first; if there is none on one side, fall back to the nearest pivot or Fibonacci level.
  const near = (l: Level) => Number.isFinite(l.price) && Math.abs(l.distancePct) <= 60;
  const below = (kinds: Level["kind"][]) => levels.filter((l) => kinds.includes(l.kind) && l.price < price && near(l)).sort((a, b) => b.price - a.price);
  const above = (kinds: Level["kind"][]) => levels.filter((l) => kinds.includes(l.kind) && l.price > price && near(l)).sort((a, b) => a.price - b.price);
  const supports = below(["support"]).length ? below(["support"]) : below(["pivot", "fib"]);
  const resistances = above(["resistance"]).length ? above(["resistance"]) : above(["pivot", "fib"]);
  const bullPct = Math.round(((clamp(avg / 100) + 1) / 2) * 100);

  return {
    direction, bullPct, confidence, confidenceLabel, phase, aligned, notes,
    levels: levels.filter((l) => Number.isFinite(l.price) && Math.abs(l.distancePct) <= 60).sort((a, b) => b.price - a.price),
    nearestSupport: supports[0] ?? null,
    nearestResistance: resistances[0] ?? null,
  };
}
