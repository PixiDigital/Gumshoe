import Link from "next/link";
import { fmtPrice } from "@/lib/format";
import type { Level, Overview, TfReading } from "@/lib/ta/analyze";
import type { PoolAnalysis } from "@/lib/ta/server";
import { ScoreCell } from "./ScannerTable";

const PHASES: Overview["phase"][] = ["Trend continuation", "Overextended", "Possible reversal", "Range"];

function Ring({ value, label }: { value: number; label: string }) {
  const r = 26;
  const c = 2 * Math.PI * r;
  const tone = value >= 7.5 ? "var(--green)" : value >= 5 ? "var(--yellow)" : "var(--orange)";
  return (
    <div className="ring" aria-label={`Setup confidence ${value} out of 10, ${label}`}>
      <svg width="68" height="68" viewBox="0 0 68 68" aria-hidden>
        <circle cx="34" cy="34" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
        <circle cx="34" cy="34" r={r} fill="none" stroke={tone} strokeWidth="6" strokeLinecap="round" strokeDasharray={`${(value / 10) * c} ${c}`} transform="rotate(-90 34 34)" />
      </svg>
      <b>{value.toFixed(1)}</b>
      <span>{label}</span>
    </div>
  );
}

function pctText(n: number) {
  return `${n >= 0 ? "+" : ""}${n.toFixed(1)}%`;
}

function Tile({ name, value, hint, tone }: { name: string; value: string; hint: string; tone?: "up" | "down" }) {
  return (
    <div className="ind-tile">
      <span className="label">{name}</span>
      <b className={tone}>{value}</b>
      <span className="muted tiny">{hint}</span>
    </div>
  );
}

function indicatorTiles(m: TfReading) {
  const t = m.tf;
  const f = (v: number, d = 1) => (Number.isFinite(v) ? v.toFixed(d) : "–");
  return [
    { name: `RSI (${t})`, value: f(m.rsi, 0), hint: m.rsi >= 70 ? "Overbought" : m.rsi <= 30 ? "Oversold" : m.rsi >= 55 ? "Buyers ahead" : m.rsi <= 45 ? "Sellers ahead" : "Balanced", tone: m.rsi >= 55 ? "up" : m.rsi <= 45 ? "down" : undefined },
    { name: `MACD (${t})`, value: m.macdHist > 0 ? "Positive" : m.macdHist < 0 ? "Negative" : "–", hint: m.macdCross === "up" ? "Just crossed up" : m.macdCross === "down" ? "Just crossed down" : "Histogram side", tone: m.macdHist > 0 ? "up" : m.macdHist < 0 ? "down" : undefined },
    { name: `ADX (${t})`, value: f(m.adx, 0), hint: m.adx >= 25 ? "Strong trend" : m.adx >= 18 ? "Trend forming" : "No trend" },
    { name: `Supertrend (${t})`, value: m.supertrend === 1 ? "Up" : m.supertrend === -1 ? "Down" : "–", hint: m.supertrendFlip ? "Just flipped" : "Direction", tone: m.supertrend === 1 ? "up" : m.supertrend === -1 ? "down" : undefined },
    { name: `EMA 20/50 (${t})`, value: m.emaTrend === "up" ? "Up" : m.emaTrend === "down" ? "Down" : "Mixed", hint: m.emaCross === "golden" ? "Golden cross" : m.emaCross === "death" ? "Death cross" : "Price vs averages", tone: m.emaTrend === "up" ? "up" : m.emaTrend === "down" ? "down" : undefined },
    { name: `Bollinger %B (${t})`, value: Number.isFinite(m.percentB) ? `${Math.round(m.percentB * 100)}%` : "–", hint: m.squeeze ? "Squeeze: big move may follow" : m.percentB > 1 ? "Above the upper band" : m.percentB < 0 ? "Below the lower band" : "Inside the bands" },
    { name: `Volume (${t})`, value: Number.isFinite(m.volumeRatio) ? `${m.volumeRatio.toFixed(1)}x` : "–", hint: "vs 20-candle average", tone: m.volumeRatio >= 1.5 ? ("up" as const) : undefined },
  ] as { name: string; value: string; hint: string; tone?: "up" | "down" }[];
}

function LevelRow({ l }: { l: Level }) {
  return (
    <li className={`level level-${l.kind}`}>
      <span>{l.label}</span>
      <span className="num">{fmtPrice(l.price)}</span>
      <span className={`num tiny ${l.distancePct >= 0 ? "up" : "down"}`}>{pctText(l.distancePct)}</span>
    </li>
  );
}

export function TokenAnalysis({ a }: { a: PoolAnalysis }) {
  const o = a.overview;
  const ok = a.readings.filter((r) => r.enough);
  if (ok.length === 0) {
    return (
      <section className="panel" aria-labelledby="ta-title">
        <h2 id="ta-title" className="label">
          Technical analysis
        </h2>
        <p className="muted" style={{ marginBottom: 0 }}>
          Not enough price history yet for a reliable reading. New tokens need at least a day or two of trading.
        </p>
      </section>
    );
  }
  const main = ok.find((r) => r.tf === "4H") ?? ok.find((r) => r.tf === "1H") ?? ok[0];
  return (
    <section className="panel ta" aria-labelledby="ta-title">
      <div className="ta-head">
        <div className="stack" style={{ gap: 6 }}>
          <h2 id="ta-title" className="label" style={{ margin: 0 }}>
            Technical analysis
          </h2>
          <p className={`ta-direction ${o.direction}`}>
            {o.direction === "bullish" ? "Bullish" : o.direction === "bearish" ? "Bearish" : "Neutral"}
            {o.aligned ? <span className="ta-badge">✓ Timeframes agree</span> : null}
          </p>
        </div>
        <Ring value={o.confidence} label={o.confidenceLabel} />
      </div>

      <div className="ta-bar" aria-label={`Direction: ${o.bullPct}% bullish`}>
        <div className="ta-bar-track">
          <span className="ta-bar-dot" style={{ left: `${o.bullPct}%` }} />
        </div>
        <div className="ta-bar-labels">
          <span className="down">Bearish {100 - o.bullPct}</span>
          <span className="muted">Neutral</span>
          <span className="up">Bullish {o.bullPct}</span>
        </div>
      </div>

      <div className="ta-phases" role="list" aria-label="Market phase">
        {PHASES.map((p) => (
          <span key={p} role="listitem" className={`ta-phase${p === o.phase ? " on" : ""}`}>
            {p}
          </span>
        ))}
      </div>

      <div className="ta-mtf">
        {a.readings.map((r) => (
          <div key={r.tf} className="ta-mtf-cell">
            <span className="label">{r.tf}</span>
            <ScoreCell v={r.enough ? r.score : null} />
          </div>
        ))}
      </div>

      <div className="ta-cols">
        <div className="stack" style={{ gap: 10 }}>
          <h3 className="label" style={{ margin: 0 }}>
            Active signals
          </h3>
          <ul className="ta-notes">
            {o.notes.map((n, i) => (
              <li key={i} className={`ta-note ${n.tone}`}>
                {n.text}
              </li>
            ))}
          </ul>
        </div>
        <div className="stack" style={{ gap: 10 }}>
          <h3 className="label" style={{ margin: 0 }}>
            Key levels
          </h3>
          <div className="ta-near">
            <div>
              <span className="label">Nearest support</span>
              <b className="up">{o.nearestSupport ? fmtPrice(o.nearestSupport.price) : "–"}</b>
              <span className="muted tiny">{o.nearestSupport ? `${pctText(o.nearestSupport.distancePct)} · ${o.nearestSupport.label}` : "none below"}</span>
            </div>
            <div>
              <span className="label">Nearest resistance</span>
              <b className="down">{o.nearestResistance ? fmtPrice(o.nearestResistance.price) : "–"}</b>
              <span className="muted tiny">{o.nearestResistance ? `${pctText(o.nearestResistance.distancePct)} · ${o.nearestResistance.label}` : "none above"}</span>
            </div>
          </div>
          <details className="ta-levels">
            <summary className="muted">Pivots and Fibonacci levels</summary>
            <ul>
              {o.levels
                .filter((l) => l.kind === "pivot" || l.kind === "fib")
                .map((l) => (
                  <LevelRow key={`${l.label}-${l.price}`} l={l} />
                ))}
            </ul>
          </details>
        </div>
      </div>

      <div className="ind-grid">
        {indicatorTiles(main).map((t) => (
          <Tile key={t.name} {...t} />
        ))}
      </div>

      <p className="muted tiny" style={{ margin: 0 }}>
        Based on price data for the most active pool, updated every 10 minutes. It describes the chart, it does not predict it. Not financial advice.
      </p>
    </section>
  );
}

/** What free users see: the layout, blurred, with no real numbers in it. */
export function TokenAnalysisLocked() {
  return (
    <section className="panel ta ta-locked" aria-labelledby="ta-title">
      <div className="ta-head">
        <div className="stack" style={{ gap: 6 }}>
          <h2 id="ta-title" className="label" style={{ margin: 0 }}>
            Technical analysis
          </h2>
          <p className="ta-direction neutral blur-text">Direction</p>
        </div>
        <div className="ring blur-text" aria-hidden>
          <b>0.0</b>
        </div>
      </div>
      <div className="ta-mtf blur-text" aria-hidden>
        {["15m", "1H", "4H", "1D", "1W"].map((t) => (
          <div key={t} className="ta-mtf-cell">
            <span className="label">{t}</span>
            <span className="score-cell score-na">+00</span>
          </div>
        ))}
      </div>
      <div className="ta-lock">
        <p style={{ margin: 0 }}>
          <b>Paid plan:</b> trend score on 5 timeframes, setup confidence, RSI, MACD, ADX, Supertrend, Bollinger, volume, support and resistance, pivots and
          Fibonacci levels, in plain English.
        </p>
        <Link className="btn btn-primary" href="/pricing">
          Unlock with a check pack
        </Link>
      </div>
    </section>
  );
}
