import "server-only";
import { getCoinChart } from "./coingecko/coin";
import { getPoolOhlcv, getRwaChart } from "./coingecko/onchain";
import { bucketCandles, fixedBucket, monthBucket, weekBucket, type Candle, type Timeframe } from "./timeframes";

/** How each timeframe is read from the pool OHLCV endpoint. */
const POOL: Record<Timeframe, { unit: "minute" | "hour" | "day"; aggregate: number; limit: number; regroup?: (t: number) => number }> = {
  "1m": { unit: "minute", aggregate: 1, limit: 300 },
  "5m": { unit: "minute", aggregate: 5, limit: 288 },
  "15m": { unit: "minute", aggregate: 15, limit: 288 },
  "1H": { unit: "hour", aggregate: 1, limit: 168 },
  "4H": { unit: "hour", aggregate: 4, limit: 180 },
  "1D": { unit: "day", aggregate: 1, limit: 180 },
  "1W": { unit: "day", aggregate: 1, limit: 730, regroup: weekBucket },
  "1M": { unit: "day", aggregate: 1, limit: 1000, regroup: monthBucket },
};

function clean(candles: Candle[]): Candle[] {
  const sorted = candles.filter((c) => [c.open, c.high, c.low, c.close].every(Number.isFinite)).sort((a, b) => a.time - b.time);
  return sorted.filter((c, i) => i === 0 || c.time !== sorted[i - 1].time);
}

export async function poolCandles(pool: string, tf: Timeframe): Promise<Candle[]> {
  const cfg = POOL[tf];
  const res = await getPoolOhlcv(pool, cfg.unit, cfg.aggregate, cfg.limit);
  const raw = (res?.data.attributes.ohlcv_list ?? []).map(([t, o, h, l, c, v]) => ({ time: t, open: o, high: h, low: l, close: c, volume: v }));
  return clean(cfg.regroup ? bucketCandles(clean(raw), cfg.regroup) : raw);
}

/**
 * Tokenized stocks/ETFs only have price points, so candles are built from them.
 * The finest data CoinGecko gives here is about 5 minutes, so 1m is not available.
 * Volume is not drawn for them (CoinGecko only gives a rolling 24h total).
 */
const RWA: Record<Timeframe, { days: number | "max"; bucket: (t: number) => number } | null> = {
  "1m": null,
  "5m": { days: 1, bucket: fixedBucket(300) },
  "15m": { days: 3, bucket: fixedBucket(900) },
  "1H": { days: 7, bucket: fixedBucket(3600) },
  "4H": { days: 30, bucket: fixedBucket(14400) },
  "1D": { days: 180, bucket: fixedBucket(86400) },
  "1W": { days: 730, bucket: weekBucket },
  "1M": { days: "max", bucket: monthBucket },
};

export async function rwaCandles(id: string, tf: Timeframe): Promise<Candle[]> {
  const cfg = RWA[tf];
  if (!cfg) return [];
  const res = await getRwaChart(id, cfg.days);
  return pointCandles(res?.tokenized_prices ?? [], cfg.bucket);
}

/**
 * Any cryptocurrency, from price points: about 5 minutes apart for the last day, hourly up to
 * 90 days, daily beyond. History reaches one year back, so 1m is not available.
 */
const COIN: Record<Timeframe, { days: number; bucket: (t: number) => number } | null> = {
  "1m": null,
  "5m": { days: 1, bucket: fixedBucket(300) },
  "15m": { days: 1, bucket: fixedBucket(900) },
  "1H": { days: 7, bucket: fixedBucket(3600) },
  "4H": { days: 30, bucket: fixedBucket(14400) },
  "1D": { days: 180, bucket: fixedBucket(86400) },
  "1W": { days: 365, bucket: weekBucket },
  "1M": { days: 365, bucket: monthBucket },
};

export async function coinCandles(id: string, tf: Timeframe): Promise<Candle[]> {
  const cfg = COIN[tf];
  if (!cfg) return [];
  const res = await getCoinChart(id, cfg.days);
  return pointCandles(res?.prices ?? [], cfg.bucket);
}

/** Candles from [ms, price] points; each candle opens where the previous one closed. */
function pointCandles(prices: [number, number][], bucket: (t: number) => number): Candle[] {
  const points: Candle[] = prices.map(([ms, p]) => {
    const t = Math.floor(ms / 1000);
    return { time: t, open: p, high: p, low: p, close: p, volume: 0 };
  });
  const candles = bucketCandles(clean(points), bucket);
  // Each candle opens where the previous one closed, so moves between price points are visible.
  for (let i = 1; i < candles.length; i++) {
    const c = candles[i];
    c.open = candles[i - 1].close;
    c.high = Math.max(c.high, c.open);
    c.low = Math.min(c.low, c.open);
  }
  return candles;
}
