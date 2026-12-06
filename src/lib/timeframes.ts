/** Chart timeframes (candle sizes), shared by the API route and the chart UI. */
export const TIMEFRAMES = {
  "1m": { label: "1m", seconds: 60, span: "last 5 hours" },
  "5m": { label: "5m", seconds: 300, span: "last 24 hours" },
  "15m": { label: "15m", seconds: 900, span: "last 3 days" },
  "1H": { label: "1H", seconds: 3600, span: "last 7 days" },
  "4H": { label: "4H", seconds: 14400, span: "last 30 days" },
  "1D": { label: "1D", seconds: 86400, span: "last 6 months" },
  "1W": { label: "1W", seconds: 604800, span: "last 2 years" },
  "1M": { label: "1M", seconds: 2592000, span: "all history" },
} as const;

export type Timeframe = keyof typeof TIMEFRAMES;
export const TIMEFRAME_KEYS = Object.keys(TIMEFRAMES) as Timeframe[];
export const DEFAULT_TIMEFRAME: Timeframe = "5m";

export function isTimeframe(v: unknown): v is Timeframe {
  return typeof v === "string" && v in TIMEFRAMES;
}

export interface Candle {
  time: number; // unix seconds
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

/** Group candles (or price points turned into 1-point candles) into bigger buckets. */
export function bucketCandles(candles: Candle[], bucket: (t: number) => number): Candle[] {
  const out: Candle[] = [];
  for (const c of [...candles].sort((a, b) => a.time - b.time)) {
    const key = bucket(c.time);
    const last = out[out.length - 1];
    if (last && last.time === key) {
      last.high = Math.max(last.high, c.high);
      last.low = Math.min(last.low, c.low);
      last.close = c.close;
      last.volume += c.volume;
    } else {
      out.push({ time: key, open: c.open, high: c.high, low: c.low, close: c.close, volume: c.volume });
    }
  }
  return out;
}

export const fixedBucket = (seconds: number) => (t: number) => Math.floor(t / seconds) * seconds;

/** Monday 00:00 UTC of the week. */
export const weekBucket = (t: number) => {
  const d = new Date(t * 1000);
  const day = (d.getUTCDay() + 6) % 7;
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - day) / 1000;
};

/** First day of the month, 00:00 UTC. */
export const monthBucket = (t: number) => {
  const d = new Date(t * 1000);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) / 1000;
};
