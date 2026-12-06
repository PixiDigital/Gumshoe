"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { fmtPrice, fmtUsd } from "@/lib/format";
import type { AnalysisTf } from "@/lib/ta/analyze";
import type { ScannerRow } from "@/lib/ta/server";

const TFS: AnalysisTf[] = ["15m", "1H", "4H", "1D", "1W"];
type SortKey = AnalysisTf | "price" | "change" | "volume" | "fdv" | "symbol";

export function ScoreCell({ v }: { v: number | null | undefined }) {
  if (v === null || v === undefined) return <span className="score-cell score-na">–</span>;
  const a = Math.min(Math.abs(v) / 100, 1);
  const tone = v >= 0 ? "61, 220, 132" : "255, 138, 61";
  return (
    <span className="score-cell" style={{ background: `rgba(${tone}, ${0.08 + a * 0.32})`, borderColor: `rgba(${tone}, ${0.2 + a * 0.45})`, color: `rgb(${tone})` }}>
      {v > 0 ? "+" : ""}
      {v}
    </span>
  );
}

export function ScannerTable({ rows, locked }: { rows: ScannerRow[]; locked: number }) {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortKey>("4H");
  const [dir, setDir] = useState<1 | -1>(-1);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const filtered = needle ? rows.filter((r) => r.symbol.toLowerCase().includes(needle) || r.name.toLowerCase().includes(needle)) : rows;
    const val = (r: ScannerRow): number | string => {
      switch (sort) {
        case "symbol":
          return r.symbol.toLowerCase();
        case "price":
          return r.priceUsd ?? -Infinity;
        case "change":
          return r.change24h ?? -Infinity;
        case "volume":
          return r.volume24h ?? -Infinity;
        case "fdv":
          return r.fdvUsd ?? -Infinity;
        default:
          return r.scores[sort] ?? -Infinity;
      }
    };
    return [...filtered].sort((a, b) => {
      const x = val(a);
      const y = val(b);
      return (x < y ? -1 : x > y ? 1 : 0) * dir;
    });
  }, [rows, q, sort, dir]);

  function head(key: SortKey, label: string, right = true, extra = "") {
    const active = sort === key;
    return (
      <th key={key} className={[right ? "r" : "", extra].filter(Boolean).join(" ") || undefined} aria-sort={active ? (dir === 1 ? "ascending" : "descending") : "none"}>
        <button
          className={`sort-btn${active ? " on" : ""}`}
          onClick={() => {
            if (active) setDir((d) => (d === 1 ? -1 : 1));
            else {
              setSort(key);
              setDir(key === "symbol" ? 1 : -1);
            }
          }}
        >
          {label}
          <span aria-hidden>{active ? (dir === 1 ? " ↑" : " ↓") : ""}</span>
        </button>
      </th>
    );
  }

  return (
    <div className="stack" style={{ gap: 12 }}>
      <div className="scanner-tools">
        <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a token" aria-label="Search tokens in the scanner" />
        <span className="muted tiny">Click a column to sort. Scores run from −100 (strong downtrend) to +100 (strong uptrend).</span>
      </div>
      <div className="panel scanner-panel">
        <div className="table-wrap scroll-panel">
          <table className="table scanner">
            <thead>
              <tr>
                {head("symbol", "Token", false)}
                {TFS.map((tf) => head(tf, tf, true, tf === "15m" ? "hide-sm" : ""))}
                {head("price", "Price", true, "hide-sm")}
                {head("change", "24h", true, "hide-sm")}
                {head("volume", "Volume", true, "hide-sm")}
                {head("fdv", "FDV", true, "hide-sm")}
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.address}>
                  <td>
                    <Link className="token-cell row-link" href={`/t/${r.address}`} prefetch={false}>
                      {r.image ? (
                        <img src={r.image} alt="" width={24} height={24} loading="lazy" />
                      ) : (
                        <span className="token-fallback" aria-hidden>
                          {r.symbol.slice(0, 1)}
                        </span>
                      )}
                      <span>
                        <span className="cell-title" style={{ display: "block" }}>
                          {r.symbol}
                        </span>
                        <span className="cell-sub" style={{ display: "block" }}>
                          {r.name}
                        </span>
                      </span>
                    </Link>
                  </td>
                  {TFS.map((tf) => (
                    <td key={tf} className={tf === "15m" ? "r hide-sm" : "r"}>
                      <ScoreCell v={r.scores[tf]} />
                    </td>
                  ))}
                  <td className="r num hide-sm">{fmtPrice(r.priceUsd)}</td>
                  <td className={`r num hide-sm ${(r.change24h ?? 0) >= 0 ? "up" : "down"}`}>
                    {r.change24h === null ? "–" : `${r.change24h >= 0 ? "+" : ""}${r.change24h.toFixed(1)}%`}
                  </td>
                  <td className="r num hide-sm">{fmtUsd(r.volume24h)}</td>
                  <td className="r num hide-sm">{fmtUsd(r.fdvUsd)}</td>
                </tr>
              ))}
              {Array.from({ length: locked }, (_, i) => (
                <tr key={`locked-${i}`} className="locked-row" aria-hidden>
                  <td>
                    <span className="token-cell">
                      <span className="token-fallback">?</span>
                      <span className="blur-text">Locked token</span>
                    </span>
                  </td>
                  {TFS.map((tf) => (
                    <td key={tf} className={tf === "15m" ? "r hide-sm" : "r"}>
                      <span className="score-cell score-na blur-text">+00</span>
                    </td>
                  ))}
                  <td className="r blur-text hide-sm">$0.000</td>
                  <td className="r blur-text hide-sm">+0.0%</td>
                  <td className="r blur-text hide-sm">$0.0M</td>
                  <td className="r blur-text hide-sm">$0.0M</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
