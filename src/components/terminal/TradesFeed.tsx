"use client";

import { useEffect, useState } from "react";
import type { Trade } from "@/lib/terminal";

const REFRESH_MS = 3_000;

function ago(iso: string, now: number) {
  const s = Math.max(0, Math.round((now - Date.parse(iso)) / 1000));
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.round(s / 60)}m`;
  return `${Math.round(s / 3600)}h`;
}

function money(n: number | null) {
  if (n === null) return "–";
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toFixed(n < 10 ? 2 : 0)}`;
}

function amount(n: number | null) {
  if (n === null) return "–";
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)}K`;
  return n.toLocaleString("en-US", { maximumFractionDigits: n < 1 ? 6 : 2 });
}

function price(n: number | null) {
  if (n === null) return "–";
  if (n >= 1) return `$${n.toLocaleString("en-US", { maximumFractionDigits: 4 })}`;
  return `$${n.toPrecision(4)}`;
}

export function TradesFeed({ pool, symbol, initial, serverNow }: { pool: string; symbol: string; initial: Trade[] | null; serverNow: number }) {
  const [trades, setTrades] = useState<Trade[] | null>(initial);
  // Start from the server time so the first render matches the HTML, then tick in the browser.
  const [now, setNow] = useState(serverNow);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"all" | "buy" | "sell">("all");

  useEffect(() => {
    let alive = true;
    const pull = async () => {
      if (document.hidden) return;
      try {
        const res = await fetch(`/api/terminal/trades?pool=${pool}`, { cache: "no-store" });
        const body = (await res.json()) as { trades?: Trade[]; error?: string };
        if (!alive) return;
        if (res.ok && body.trades) {
          setTrades(body.trades);
          setError("");
        } else setError(body.error || "Trades could not load.");
      } catch {
        if (alive) setError("Trades could not load.");
      }
      if (alive) setNow(Date.now());
    };
    const t = setInterval(pull, REFRESH_MS);
    const tick = setInterval(() => setNow(Date.now()), 5000);
    return () => {
      alive = false;
      clearInterval(t);
      clearInterval(tick);
    };
  }, [pool]);

  const shown = (trades ?? []).filter((t) => filter === "all" || t.kind === filter);

  return (
    <section className="panel trades" aria-labelledby="trades-title">
      <div className="panel-title" style={{ justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
        <h2 id="trades-title" className="label" style={{ margin: 0 }}>
          <span className="wallet-dot" aria-hidden /> Live trades
        </h2>
        <div className="seg" role="group" aria-label="Filter trades">
          {(["all", "buy", "sell"] as const).map((f) => (
            <button key={f} className="seg-btn" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f === "all" ? "All" : f === "buy" ? "Buys" : "Sells"}
            </button>
          ))}
        </div>
      </div>
      {error && !trades ? <p className="muted">{error}</p> : null}
      {trades && trades.length === 0 ? <p className="muted">No trades in the last 24 hours.</p> : null}
      {shown.length ? (
        <div className="table-wrap scroll-panel trades-scroll">
          <table className="table trades-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Type</th>
                <th className="r hide-sm">Price</th>
                <th className="r hide-sm">{symbol}</th>
                <th className="r">Value</th>
                <th className="r">Wallet</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((t) => (
                <tr key={t.id} className={t.kind}>
                  <td className="muted num">{ago(t.time, now)}</td>
                  <td>
                    <span className={`kind ${t.kind}`}>{t.kind === "buy" ? "Buy" : "Sell"}</span>
                  </td>
                  <td className="r num hide-sm">{price(t.priceUsd)}</td>
                  <td className="r num hide-sm">{amount(t.amount)}</td>
                  <td className={`r num ${t.kind === "buy" ? "up" : "down"}`}>{money(t.usd)}</td>
                  <td className="r">
                    <a className="mono tiny" href={`https://solscan.io/tx/${t.tx}`} target="_blank" rel="noopener noreferrer" title="Open transaction on Solscan">
                      {t.wallet.slice(0, 4)}…{t.wallet.slice(-4)} ↗
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      <p className="muted tiny" style={{ margin: "10px 0 0" }}>
        Latest trades, refreshed every few seconds.
      </p>
    </section>
  );
}
