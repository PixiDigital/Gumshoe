/**
 * Technical indicators. Pure functions over arrays, no network, unit tested.
 * Arrays are aligned to the input: values that cannot be computed yet are NaN.
 */

export type OHLCV = { time: number; open: number; high: number; low: number; close: number; volume: number };

const nan = (n: number) => new Array<number>(n).fill(NaN);

export function sma(values: number[], period: number): number[] {
  const out = nan(values.length);
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i];
    if (i >= period) sum -= values[i - period];
    if (i >= period - 1) out[i] = sum / period;
  }
  return out;
}

/** Exponential moving average, seeded with the SMA of the first `period` values. */
export function ema(values: number[], period: number): number[] {
  const out = nan(values.length);
  if (values.length < period) return out;
  const k = 2 / (period + 1);
  let prev = values.slice(0, period).reduce((a, b) => a + b, 0) / period;
  out[period - 1] = prev;
  for (let i = period; i < values.length; i++) {
    prev = values[i] * k + prev * (1 - k);
    out[i] = prev;
  }
  return out;
}

/** Wilder's smoothing (RMA), seeded with a simple average. */
function rma(values: number[], period: number, start = 0): number[] {
  const out = nan(values.length);
  if (values.length - start < period) return out;
  let prev = 0;
  for (let i = start; i < start + period; i++) prev += values[i];
  prev /= period;
  out[start + period - 1] = prev;
  for (let i = start + period; i < values.length; i++) {
    prev = (prev * (period - 1) + values[i]) / period;
    out[i] = prev;
  }
  return out;
}

/** Relative Strength Index (Wilder, 14 by default). */
export function rsi(closes: number[], period = 14): number[] {
  const gains = [0];
  const losses = [0];
  for (let i = 1; i < closes.length; i++) {
    const d = closes[i] - closes[i - 1];
    gains.push(Math.max(d, 0));
    losses.push(Math.max(-d, 0));
  }
  const g = rma(gains, period, 1);
  const l = rma(losses, period, 1);
  return closes.map((_, i) => {
    if (!Number.isFinite(g[i])) return NaN;
    if (l[i] === 0) return g[i] === 0 ? 50 : 100;
    return 100 - 100 / (1 + g[i] / l[i]);
  });
}

export function macd(closes: number[], fast = 12, slow = 26, signal = 9) {
  const f = ema(closes, fast);
  const s = ema(closes, slow);
  const line = closes.map((_, i) => f[i] - s[i]);
  const firstValid = line.findIndex(Number.isFinite);
  const sig = nan(closes.length);
  if (firstValid >= 0) {
    const tail = ema(line.slice(firstValid), signal);
    tail.forEach((v, j) => (sig[firstValid + j] = v));
  }
  const hist = line.map((v, i) => v - sig[i]);
  return { line, signal: sig, hist };
}

export function bollinger(closes: number[], period = 20, mult = 2) {
  const mid = sma(closes, period);
  const upper = nan(closes.length);
  const lower = nan(closes.length);
  const width = nan(closes.length);
  const percentB = nan(closes.length);
  for (let i = period - 1; i < closes.length; i++) {
    const slice = closes.slice(i - period + 1, i + 1);
    const m = mid[i];
    const sd = Math.sqrt(slice.reduce((a, v) => a + (v - m) ** 2, 0) / period);
    upper[i] = m + mult * sd;
    lower[i] = m - mult * sd;
    width[i] = m !== 0 ? (upper[i] - lower[i]) / m : NaN;
    percentB[i] = upper[i] !== lower[i] ? (closes[i] - lower[i]) / (upper[i] - lower[i]) : 0.5;
  }
  return { mid, upper, lower, width, percentB };
}

export function trueRange(c: OHLCV[]): number[] {
  return c.map((x, i) => (i === 0 ? x.high - x.low : Math.max(x.high - x.low, Math.abs(x.high - c[i - 1].close), Math.abs(x.low - c[i - 1].close))));
}

export function atr(c: OHLCV[], period = 14): number[] {
  return rma(trueRange(c), period);
}

/** Average Directional Index with +DI / -DI (Wilder, 14). */
export function adx(c: OHLCV[], period = 14) {
  const n = c.length;
  const plusDM = [0];
  const minusDM = [0];
  for (let i = 1; i < n; i++) {
    const up = c[i].high - c[i - 1].high;
    const down = c[i - 1].low - c[i].low;
    plusDM.push(up > down && up > 0 ? up : 0);
    minusDM.push(down > up && down > 0 ? down : 0);
  }
  const tr = trueRange(c);
  const trS = rma(tr, period, 1);
  const pS = rma(plusDM, period, 1);
  const mS = rma(minusDM, period, 1);
  const plusDI = nan(n);
  const minusDI = nan(n);
  const dx = nan(n);
  for (let i = 0; i < n; i++) {
    if (!Number.isFinite(trS[i]) || trS[i] === 0) continue;
    plusDI[i] = (100 * pS[i]) / trS[i];
    minusDI[i] = (100 * mS[i]) / trS[i];
    const sum = plusDI[i] + minusDI[i];
    dx[i] = sum === 0 ? 0 : (100 * Math.abs(plusDI[i] - minusDI[i])) / sum;
  }
  const first = dx.findIndex(Number.isFinite);
  const adxLine = first >= 0 ? rma(dx, period, first) : nan(n);
  return { adx: adxLine, plusDI, minusDI };
}

/** Supertrend (ATR 10, multiplier 3). direction +1 = up, -1 = down. */
export function supertrend(c: OHLCV[], period = 10, mult = 3) {
  const a = atr(c, period);
  const n = c.length;
  const line = nan(n);
  const direction = new Array<number>(n).fill(0);
  let upper = NaN;
  let lower = NaN;
  for (let i = 0; i < n; i++) {
    if (!Number.isFinite(a[i])) continue;
    const hl2 = (c[i].high + c[i].low) / 2;
    const bu = hl2 + mult * a[i];
    const bl = hl2 - mult * a[i];
    const prevClose = i > 0 ? c[i - 1].close : c[i].close;
    upper = !Number.isFinite(upper) || bu < upper || prevClose > upper ? bu : upper;
    lower = !Number.isFinite(lower) || bl > lower || prevClose < lower ? bl : lower;
    const prevDir = i > 0 && direction[i - 1] !== 0 ? direction[i - 1] : 1;
    let dir = prevDir;
    if (prevDir === 1 && c[i].close < lower) dir = -1;
    else if (prevDir === -1 && c[i].close > upper) dir = 1;
    direction[i] = dir;
    line[i] = dir === 1 ? lower : upper;
  }
  return { line, direction };
}

/** Last volume compared with its 20-candle average (1 = normal, 2 = twice the usual). */
export function volumeRatio(c: OHLCV[], period = 20): number {
  if (c.length < period + 1) return NaN;
  const vols = c.map((x) => x.volume);
  const avg = vols.slice(-period - 1, -1).reduce((a, b) => a + b, 0) / period;
  return avg > 0 ? vols[vols.length - 1] / avg : NaN;
}

/** Classic floor pivots from one completed candle (usually the previous day). */
export function pivots(prev: { high: number; low: number; close: number }) {
  const p = (prev.high + prev.low + prev.close) / 3;
  return { p, r1: 2 * p - prev.low, s1: 2 * p - prev.high, r2: p + (prev.high - prev.low), s2: p - (prev.high - prev.low) };
}

/** Swing highs and lows: a candle higher (lower) than `side` candles on each side. */
export function swings(c: OHLCV[], side = 2) {
  const highs: number[] = [];
  const lows: number[] = [];
  for (let i = side; i < c.length - side; i++) {
    let hi = true;
    let lo = true;
    for (let j = 1; j <= side; j++) {
      if (c[i].high <= c[i - j].high || c[i].high <= c[i + j].high) hi = false;
      if (c[i].low >= c[i - j].low || c[i].low >= c[i + j].low) lo = false;
    }
    if (hi) highs.push(c[i].high);
    if (lo) lows.push(c[i].low);
  }
  return { highs, lows };
}

export const FIB_RATIOS = [0.236, 0.382, 0.5, 0.618, 0.786] as const;

/** Fibonacci retracement levels of the last big move (between the highest high and lowest low). */
export function fibonacci(c: OHLCV[]) {
  if (c.length < 10) return null;
  let hiI = 0;
  let loI = 0;
  c.forEach((x, i) => {
    if (x.high > c[hiI].high) hiI = i;
    if (x.low < c[loI].low) loI = i;
  });
  const high = c[hiI].high;
  const low = c[loI].low;
  if (!(high > low)) return null;
  const upMove = loI < hiI; // low came first: the move was up, retracements go down from the high
  const levels = FIB_RATIOS.map((r) => ({ ratio: r, price: upMove ? high - (high - low) * r : low + (high - low) * r }));
  return { high, low, upMove, levels };
}

export const last = (a: number[]) => a[a.length - 1];
export const prevOf = (a: number[], back = 1) => a[a.length - 1 - back];
