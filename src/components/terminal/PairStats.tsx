"use client";

import { useState } from "react";
import type { PairDetail } from "@/lib/terminal";

const PERIODS = [
  { k: "m5", label: "5m" },
  { k: "h1", label: "1h" },
  { k: "h6", label: "6h" },
  { k: "h24", label: "24h" },
] as const;

function money(n: number | null) {
  if (n === null) return "–";
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

export function PairStats({ p }: { p: PairDetail }) {
  const [k, setK] = useState<(typeof PERIODS)[number]["k"]>("h24");
  const tx = p.txns[k];
  const total = tx.buys + tx.sells;
  const buyPct = total ? Math.round((tx.buys / total) * 100) : 50;
  const ch = p.change[k];
  return (
    <section className="panel pair-stats" aria-label="Pair activity">
      <div className="seg seg-full" role="group" aria-label="Period">
        {PERIODS.map((x) => (
          <button key={x.k} className="seg-btn" aria-pressed={k === x.k} onClick={() => setK(x.k)}>
            {x.label}
          </button>
        ))}
      </div>
      <div className="ps-grid">
        <div>
          <span className="label">Price change</span>
          <b className={ch === null ? "" : ch >= 0 ? "up" : "down"}>{ch === null ? "–" : `${ch >= 0 ? "+" : ""}${ch.toFixed(2)}%`}</b>
        </div>
        <div>
          <span className="label">Volume</span>
          <b>{money(p.volume[k])}</b>
        </div>
        <div>
          <span className="label">Trades</span>
          <b>{total.toLocaleString("en-US")}</b>
        </div>
        <div>
          <span className="label">Traders</span>
          <b>{tx.buyers !== null && tx.sellers !== null ? (tx.buyers + tx.sellers).toLocaleString("en-US") : "–"}</b>
        </div>
      </div>
      <div className="bs" aria-label={`${tx.buys} buys and ${tx.sells} sells`}>
        <div className="bs-labels">
          <span className="up">Buys {tx.buys.toLocaleString("en-US")}</span>
          <span className="down">Sells {tx.sells.toLocaleString("en-US")}</span>
        </div>
        <div className="bs-bar">
          <span style={{ width: `${buyPct}%` }} />
        </div>
        {tx.buyers !== null && tx.sellers !== null ? (
          <div className="bs-labels muted tiny">
            <span>{tx.buyers.toLocaleString("en-US")} buyers</span>
            <span>{tx.sellers.toLocaleString("en-US")} sellers</span>
          </div>
        ) : null}
      </div>
    </section>
  );
}
