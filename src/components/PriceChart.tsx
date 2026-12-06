"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  AreaSeries,
  CandlestickSeries,
  ColorType,
  createChart,
  CrosshairMode,
  HistogramSeries,
  type UTCTimestamp,
} from "lightweight-charts";
import { subscribeLive } from "@/lib/live-client";
import { DEFAULT_TIMEFRAME, TIMEFRAME_KEYS, TIMEFRAMES, type Candle, type Timeframe } from "@/lib/timeframes";

const UP = "#3DDC84";
const DOWN = "#FF8A3D";

type Source = { pool: string } | { rwa: string } | { coin: string };
type Kind = "candles" | "line";
type LiveTrade = { id: string; time: string; priceUsd: number | null; usd: number | null };

function precisionFor(price: number): number {
  if (price >= 1000) return 2;
  if (price >= 1) return 4;
  if (price <= 0) return 6;
  const zeros = Math.max(0, -Math.floor(Math.log10(price)));
  return Math.min(12, zeros + 3);
}

/** Candles visible when a chart opens; scrolling and zooming reach the rest. */
const VISIBLE_CANDLES = 100;

/** First timeframe with too few trades -> the next one to try (only before the visitor picks one). */
const FALLBACK: Partial<Record<Timeframe, Timeframe>> = { "5m": "1m", "1m": "15m", "15m": "1H" };

/** How often the full candle history is reloaded from the server (live ticks fill in between). */
function liveRefreshMs(tf: Timeframe): number {
  return TIMEFRAMES[tf].seconds <= 300 ? 30_000 : 60_000;
}

function fmtLivePrice(n: number) {
  if (n >= 1) return `$${n.toLocaleString("en-US", { maximumFractionDigits: 4 })}`;
  // Five digits: small tokens often move only in the last ones.
  return `$${n.toPrecision(5)}`;
}

function fmtChange(n: number) {
  const s = Math.abs(n) >= 10 ? Math.round(n).toString() : n.toFixed(1);
  return `${n > 0 ? "+" : ""}${s}%`;
}

function IconExpand() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
    </svg>
  );
}
function IconCollapse() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7" />
    </svg>
  );
}

/**
 * One chart used everywhere on the site:
 * timeframes 1m to 1M, candles or line, and an enlarged view.
 */
export function PriceChart({
  source,
  title = "Price chart",
  note,
  unavailable = [],
}: {
  source: Source;
  title?: string;
  note?: string;
  unavailable?: Timeframe[];
}) {
  const [tf, setTf] = useState<Timeframe>(DEFAULT_TIMEFRAME);
  // Until the visitor picks a timeframe, an empty one falls back to the next in this list.
  const picked = useRef(false);
  const [kind, setKind] = useState<Kind>("candles");
  const [expanded, setExpanded] = useState(false);
  const [candles, setCandles] = useState<Candle[] | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "empty" | "error">("loading");
  const box = useRef<HTMLDivElement>(null);
  const query = "pool" in source ? `pool=${source.pool}` : "coin" in source ? `coin=${encodeURIComponent(source.coin)}` : `rwa=${encodeURIComponent(source.rwa)}`;

  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`/api/candles?${query}&tf=${tf}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { candles: Candle[] }) => {
        if (d.candles.length < 2 && !picked.current) {
          let next = FALLBACK[tf];
          while (next && unavailable.includes(next)) next = FALLBACK[next];
          if (next) {
            setTf(next);
            return;
          }
        }
        setCandles(d.candles);
        setState(d.candles.length >= 2 ? "ready" : "empty");
      })
      .catch((e) => {
        if (e?.name !== "AbortError") setState("error");
      });

    // Live updates for intraday timeframes, only while the tab is visible. A failed refresh keeps the last data.
    const timer = setInterval(() => {
          if (document.hidden) return;
          fetch(`/api/candles?${query}&tf=${tf}`, { signal: ctrl.signal, cache: "no-store" })
            .then((r) => (r.ok ? r.json() : null))
            .then((d: { candles: Candle[] } | null) => {
              // Server candles can be up to a minute old: keep a newer live-ticked last candle on top of them.
              if (d && d.candles.length >= 2)
                setCandles((prev) => {
                  const lastLive = prev?.[prev.length - 1];
                  const lastServer = d.candles[d.candles.length - 1];
                  if (!lastLive || lastLive.time < lastServer.time) return d.candles;
                  return [...d.candles.filter((c) => c.time < lastLive.time), lastLive];
                });
            })
            .catch(() => {});
        }, liveRefreshMs(tf));
    return () => {
      ctrl.abort();
      clearInterval(timer);
    };
    // `unavailable` is a fixed list per page; it only matters for the first fallback.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, tf]);

  // Live ticks: every swap streamed from Solana (about 0.5 s), or the pool's latest trades every 3 s
  // when the stream is not available. Ticks move the last candle between candle refreshes.
  const [live, setLive] = useState<{ price: number; dir: "up" | "down" | null } | null>(null);
  const [streaming, setStreaming] = useState(false);
  const pool = "pool" in source ? source.pool : null;
  useEffect(() => {
    const bucket = TIMEFRAMES[tf].seconds;
    if (!pool) return;
    // Day, week and month candles are not aligned to plain time buckets: ticks only move the last one.
    const longCandles = bucket >= 86_400;
    let alive = true;

    /** Applies ticks (oldest first; ts in seconds) to the live price and the candles. */
    const applyTicks = (ticks: { ts: number; p: number; v: number }[]) => {
      if (!alive || !ticks.length) return;
      const latest = ticks[ticks.length - 1].p;
      setLive((prev) => ({ price: latest, dir: prev ? (latest > prev.price ? "up" : latest < prev.price ? "down" : prev.dir) : null }));
      setCandles((cs) => {
        if (!cs || cs.length < 2) return cs;
        const next = cs.slice();
        for (const { ts, p, v } of ticks) {
          const start = Math.floor(ts / bucket) * bucket;
          const last = next[next.length - 1];
          if (start === last.time || (longCandles && ts >= last.time)) {
            next[next.length - 1] = { ...last, close: p, high: Math.max(last.high, p), low: Math.min(last.low, p), volume: last.volume + v };
          } else if (!longCandles && start > last.time) {
            next.push({ time: start, open: last.close, high: Math.max(last.close, p), low: Math.min(last.close, p), close: p, volume: v });
          }
        }
        return next;
      });
    };

    // Trades already applied by the fallback polling, and whether its next pull is the first one.
    const seen = new Set<string>();
    let first = true;

    // Stream (shared with other live parts of the page). While it is not live, the trade polling below takes over.
    let live = false;
    const unsubscribe = subscribeLive(
      `pool=${pool}`,
      (t) => applyTicks([{ ts: Math.floor(t.t / 1000), p: t.p, v: t.v }]),
      (state) => {
        live = state === "live";
        if (!live) first = true;
        setStreaming(live);
      },
    );

    // Fallback: the pool's latest trades from CoinGecko, while the stream is not running.
    const pull = async () => {
      if (document.hidden || live) return;
      try {
        const res = await fetch(`/api/terminal/trades?pool=${pool}`, { cache: "no-store" });
        if (!res.ok) return;
        const { trades } = (await res.json()) as { trades?: LiveTrade[] };
        if (!alive || live || !trades?.length) return;
        // Oldest first, only trades with a price and not applied yet.
        const fresh = trades
          .filter((t) => t.priceUsd !== null && !seen.has(t.id))
          .sort((a, b) => Date.parse(a.time) - Date.parse(b.time));
        fresh.forEach((t) => seen.add(t.id));
        // On the first pull the candles already contain these trades: only move the price, add no volume.
        const applyVolume = !first;
        first = false;
        applyTicks(
          fresh.map((t) => ({ ts: Math.floor(Date.parse(t.time) / 1000), p: t.priceUsd as number, v: applyVolume ? (t.usd ?? 0) : 0 })),
        );
      } catch {
        /* keep the last data */
      }
    };
    pull();
    const timer = setInterval(pull, 3_000);
    return () => {
      alive = false;
      clearInterval(timer);
      unsubscribe();
    };
  }, [pool, tf]);

  // Latest candles for the chart-building effect, which must not re-run on every live refresh.
  const candlesRef = useRef<Candle[] | null>(null);
  useEffect(() => {
    candlesRef.current = candles;
  }, [candles]);
  const seriesRef = useRef<{ setMain: (c: Candle[]) => void; setVol: ((c: Candle[]) => void) | null } | null>(null);
  const ready = state === "ready";

  useEffect(() => {
    const candles = candlesRef.current;
    if (!ready || !candles || !box.current) return;
    const precision = precisionFor(candles[candles.length - 1].close);
    const intraday = TIMEFRAMES[tf].seconds < 86400;
    const chart = createChart(box.current, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: "#8B95A1",
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
        attributionLogo: false,
      },
      grid: { vertLines: { color: "rgba(255,255,255,0.04)" }, horzLines: { color: "rgba(255,255,255,0.04)" } },
      rightPriceScale: { borderColor: "rgba(255,255,255,0.08)" },
      timeScale: { borderColor: "rgba(255,255,255,0.08)", timeVisible: intraday, secondsVisible: false },
      crosshair: { mode: CrosshairMode.Normal },
    });
    const priceFormat = { type: "price" as const, precision, minMove: 1 / 10 ** precision };
    const up = candles[candles.length - 1].close >= candles[0].open;

    let setMain: (c: Candle[]) => void;
    if (kind === "candles") {
      const s = chart.addSeries(CandlestickSeries, {
        upColor: UP, downColor: DOWN, borderUpColor: UP, borderDownColor: DOWN, wickUpColor: UP, wickDownColor: DOWN, priceFormat,
      });
      setMain = (cs) => s.setData(cs.map((c) => ({ time: c.time as UTCTimestamp, open: c.open, high: c.high, low: c.low, close: c.close })));
    } else {
      const s = chart.addSeries(AreaSeries, {
        lineColor: up ? UP : DOWN,
        topColor: up ? "rgba(61,220,132,0.25)" : "rgba(255,138,61,0.25)",
        bottomColor: "rgba(0,0,0,0)",
        lineWidth: 2,
        priceFormat,
      });
      setMain = (cs) => s.setData(cs.map((c) => ({ time: c.time as UTCTimestamp, value: c.close })));
    }
    setMain(candles);

    let setVol: ((c: Candle[]) => void) | null = null;
    if (candles.some((c) => c.volume > 0)) {
      const vol = chart.addSeries(HistogramSeries, { priceFormat: { type: "volume" }, priceScaleId: "vol" });
      chart.priceScale("vol").applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });
      setVol = (cs) =>
        vol.setData(
          cs.map((c) => ({
            time: c.time as UTCTimestamp,
            value: c.volume,
            color: c.close >= c.open ? "rgba(61,220,132,0.3)" : "rgba(255,138,61,0.3)",
          })),
        );
      setVol(candles);
    }
    // Show about the last 100 candles with room on the right. With fewer candles the range starts
    // before the first one, so a new pair still gets thin, readable candles instead of a few huge ones.
    const n = candles.length;
    chart.timeScale().setVisibleLogicalRange({ from: n - VISIBLE_CANDLES, to: n + 3 });
    seriesRef.current = { setMain, setVol };
    return () => {
      seriesRef.current = null;
      chart.remove();
    };
  }, [ready, tf, kind, expanded]);

  // Live refresh: put new candles into the existing chart, keeping the user's zoom and scroll.
  useEffect(() => {
    if (!candles || !seriesRef.current) return;
    seriesRef.current.setMain(candles);
    seriesRef.current.setVol?.(candles);
  }, [candles]);

  const close = useCallback(() => setExpanded(false), []);
  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [expanded, close]);

  const change =
    candles && candles.length >= 2 && candles[0].open > 0 ? ((candles[candles.length - 1].close - candles[0].open) / candles[0].open) * 100 : null;

  const pick = (k: Timeframe) => {
    if (k === tf || unavailable.includes(k)) return;
    picked.current = true;
    setState("loading");
    setTf(k);
  };

  const body = (
    <div className={`chart${expanded ? " chart-expanded" : ""}`} role={expanded ? "dialog" : undefined} aria-modal={expanded || undefined} aria-label={expanded ? title : undefined}>
      <div className="chart-head">
        <div>
          <h2 className="h-card">{title}</h2>
          <p className="muted small" style={{ margin: 0 }}>
            {live ? (
              <>
                <span className={`mono live-price ${live.dir ?? ""}`} key={live.price} aria-live="polite">
                  {fmtLivePrice(live.price)} {live.dir === "up" ? "▲" : live.dir === "down" ? "▼" : ""}
                </span>
                {streaming ? (
                  <span className="live-badge" title="Every swap, streamed from Solana">
                    {" "}LIVE
                  </span>
                ) : null}
                {" · "}
              </>
            ) : null}
            {TIMEFRAMES[tf].label} candles · {TIMEFRAMES[tf].span}
            {change !== null && state === "ready" ? (
              <>
                {" · "}
                <span className={change >= 0 ? "up" : "down"}>{fmtChange(change)}</span>
              </>
            ) : null}
          </p>
        </div>
        <div className="chart-tools">
          <div className="seg" role="group" aria-label="Chart type">
            <button type="button" className="seg-btn" aria-pressed={kind === "candles"} onClick={() => setKind("candles")}>
              Candles
            </button>
            <button type="button" className="seg-btn" aria-pressed={kind === "line"} onClick={() => setKind("line")}>
              Line
            </button>
          </div>
          <button type="button" className="seg-btn icon-btn" onClick={() => setExpanded((v) => !v)} aria-label={expanded ? "Close large chart" : "Open large chart"}>
            {expanded ? <IconCollapse /> : <IconExpand />}
          </button>
        </div>
      </div>
      <div className="seg seg-wide" role="group" aria-label="Chart timeframe">
        {TIMEFRAME_KEYS.map((k) => (
          <button
            key={k}
            type="button"
            className="seg-btn"
            aria-pressed={tf === k}
            disabled={unavailable.includes(k)}
            title={unavailable.includes(k) ? "Not available for this asset" : undefined}
            onClick={() => pick(k)}
          >
            {TIMEFRAMES[k].label}
          </button>
        ))}
      </div>
      <div className="chart-box" aria-busy={state === "loading"}>
        {state === "ready" ? (
          <div ref={box} className="chart-canvas" role="img" aria-label={`${kind === "candles" ? "Candlestick" : "Line"} price chart, ${TIMEFRAMES[tf].span}`} />
        ) : (
          <div className="chart-empty">
            {state === "loading" ? <span className="skeleton-line" /> : null}
            <span className="muted small">
              {state === "loading" ? "Loading chart…" : state === "empty" ? "Not enough trades for this timeframe. Try a longer one." : "Chart data is not available right now."}
            </span>
          </div>
        )}
      </div>
      <p className="muted tiny" style={{ margin: 0 }}>
        {note ? `${note} · ` : ""}Charts by{" "}
        <a href="https://www.tradingview.com/" target="_blank" rel="noopener noreferrer">
          TradingView
        </a>
      </p>
    </div>
  );

  // The enlarged view is rendered on <body>, so parent effects (blur, transforms) cannot clip or move it.
  return expanded ? (
    <>
      <div className="chart-placeholder" aria-hidden="true" />
      {createPortal(
        <>
          <div className="chart-backdrop" onClick={close} />
          {body}
        </>,
        document.body,
      )}
    </>
  ) : (
    body
  );
}
