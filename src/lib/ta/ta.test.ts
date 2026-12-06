import assert from "node:assert/strict";
import { test } from "node:test";
import { overview, readTimeframe } from "./analyze";
import { adx, bollinger, ema, fibonacci, macd, pivots, rsi, sma, supertrend, type OHLCV } from "./indicators";

const near = (a: number, b: number, eps = 0.01) => assert.ok(Math.abs(a - b) <= eps, `${a} != ${b}`);

// The textbook rounds the average gain/loss (0.24 / 0.10) before dividing, so it shows 70.53.
// Exact averages (0.2386 / 0.1000) give 70.46. We accept the textbook values within 0.1.
test("RSI matches Wilder's textbook example", () => {
  const closes = [44.34, 44.09, 44.15, 43.61, 44.33, 44.83, 45.1, 45.42, 45.84, 46.08, 45.89, 46.03, 45.61, 46.28, 46.28, 46.0, 46.03];
  const r = rsi(closes);
  assert.ok(Number.isNaN(r[13]));
  near(r[14], 70.53, 0.1);
  near(r[15], 66.32, 0.1);
  near(r[16], 66.55, 0.1);
  near(r[14], 70.464, 0.001);
});

test("SMA, EMA and MACD basics", () => {
  assert.deepEqual(sma([1, 2, 3, 4], 2).slice(1), [1.5, 2.5, 3.5]);
  const e = ema([1, 2, 3, 4, 5], 3);
  near(e[2], 2);
  near(e[3], 3);
  near(e[4], 4);
  const closes = Array.from({ length: 60 }, (_, i) => 10 + i * 0.5);
  const m = macd(closes);
  assert.ok(m.line[59] > 0);
  near(m.hist[59], m.line[59] - m.signal[59], 1e-9);
});

test("Bollinger on a flat series has zero width", () => {
  const b = bollinger(new Array(30).fill(5));
  near(b.width[29], 0, 1e-12);
  near(b.percentB[29], 0.5, 1e-12);
});

const trend = (n: number, step: number, start = 100): OHLCV[] =>
  Array.from({ length: n }, (_, i) => {
    const c = start + i * step + Math.sin(i) * Math.abs(step) * 0.3;
    return { time: i, open: c - step / 2, high: c + Math.abs(step), low: c - Math.abs(step), close: c, volume: 1000 + i };
  });

test("ADX is high and +DI leads in a steady uptrend; Supertrend follows direction", () => {
  const up = trend(80, 1);
  const a = adx(up);
  assert.ok(a.adx[79] > 25);
  assert.ok(a.plusDI[79] > a.minusDI[79]);
  assert.equal(supertrend(up).direction[79], 1);
  const down = trend(80, -1, 200);
  assert.equal(supertrend(down).direction[79], -1);
});

test("pivots and Fibonacci", () => {
  const p = pivots({ high: 12, low: 8, close: 10 });
  near(p.p, 10);
  near(p.r1, 12);
  near(p.s1, 8);
  const f = fibonacci(trend(40, 1));
  assert.ok(f && f.upMove);
  near(f!.levels[3].price, f!.high - (f!.high - f!.low) * 0.618, 1e-9);
});

test("trend scores and overview point the right way", () => {
  const up = readTimeframe("4H", trend(120, 1));
  const down = readTimeframe("4H", trend(120, -1, 300));
  assert.ok(up.enough && up.score > 50, `up ${up.score}`);
  assert.ok(down.score < -50, `down ${down.score}`);
  assert.equal(readTimeframe("1H", trend(10, 1)).enough, false);

  const ups = (["1H", "4H", "1D"] as const).map((tf) => readTimeframe(tf, trend(120, 1)));
  const o = overview(ups, { h4: trend(120, 1), d1: trend(120, 1) });
  assert.equal(o.direction, "bullish");
  assert.equal(o.aligned, true);
  assert.ok(o.confidence >= 5 && o.confidence <= 10);
  assert.ok(o.bullPct > 50);
  assert.ok(o.notes.length > 0);
});

test("nearest support and resistance come from real swings around the price", () => {
  // up, pull back, up again: creates a swing high above and a swing low below the last price
  const c: OHLCV[] = [];
  let p = 100;
  for (let i = 0; i < 150; i++) {
    p += i < 60 ? 0.5 : i < 90 ? -0.6 : i < 130 ? 0.3 : -0.4;
    c.push({ time: i, open: p, high: p + 0.3 + (i % 7 === 0 ? 1.5 : 0), low: p - 0.3 - (i % 11 === 0 ? 1.5 : 0), close: p, volume: 100 });
  }
  const readings = (["1H", "4H", "1D"] as const).map((tf) => readTimeframe(tf, c));
  const o = overview(readings, { h4: c, d1: c });
  const price = c[c.length - 1].close;
  assert.ok(o.nearestSupport && o.nearestSupport.price < price);
  assert.ok(o.nearestResistance && o.nearestResistance.price > price);
  assert.ok(Math.abs(o.nearestSupport!.distancePct) <= 60);
});
