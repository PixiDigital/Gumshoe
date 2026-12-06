"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { ExploreRow, ExploreTab } from "@/lib/explore";
import { changeClass, fmtPct, fmtPrice } from "@/lib/format";
import { subscribeLive } from "@/lib/live-client";

type LivePrice = { p: number; dir: "up" | "down" | null; at: number };

/**
 * The Explore list. Solana token prices move with every swap (streamed from Solana);
 * stocks, ETFs and perps update when the page refreshes.
 */
export function ExploreTable({ rows, tab }: { rows: ExploreRow[]; tab: ExploreTab }) {
  const [prices, setPrices] = useState<Record<string, LivePrice>>({});
  const [streaming, setStreaming] = useState(false);
  const streamable = tab === "traded" || tab === "top";

  useEffect(() => {
    if (!streamable) return;
    return subscribeLive(
      `explore=${tab}`,
      (t) =>
        setPrices((prev) => {
          const old = prev[t.pool];
          const dir = old ? (t.p > old.p ? "up" : t.p < old.p ? "down" : old.dir) : null;
          return { ...prev, [t.pool]: { p: t.p, dir, at: t.t } };
        }),
      (state) => setStreaming(state === "live"),
    );
  }, [tab, streamable]);

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th className="hide-sm" style={{ width: 36 }}>
              #
            </th>
            <th>{tab === "perps" ? "Market" : "Asset"}</th>
            <th className="r">
              Price{" "}
              {streamable && streaming ? (
                <span className="live-badge" title="Prices move with every swap on Solana">
                  LIVE
                </span>
              ) : null}
            </th>
            <th className="r">24h</th>
            <th className="r hide-sm">{tab === "perps" ? "Volume" : "Details"}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <Row key={row.key} row={row} i={i} live={row.live ? prices[row.live.pool] : undefined} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Row({ row, i, live }: { row: ExploreRow; i: number; live: LivePrice | undefined }) {
  const title = (
    <>
      {row.imageUrl ? (
        <img className="token-img" src={row.imageUrl} alt="" width={32} height={32} style={{ width: 32, height: 32 }} loading="lazy" />
      ) : (
        <span
          className="token-img"
          style={{ width: 32, height: 32, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, color: "var(--muted)" }}
          aria-hidden="true"
        >
          {row.symbol.slice(0, 3)}
        </span>
      )}
      <span style={{ minWidth: 0 }}>
        <span className="cell-title" style={{ display: "block" }}>
          {row.symbol}
        </span>
        <span className="cell-sub" style={{ display: "block" }}>
          {row.name}
        </span>
      </span>
    </>
  );
  return (
    <tr className={row.href ? "click" : undefined}>
      <td className="muted num hide-sm">{i + 1}</td>
      <td style={{ maxWidth: 280 }}>
        {row.href ? (
          <Link className="row-link" href={row.href} prefetch={false}>
            {title}
          </Link>
        ) : (
          <span className="row-link">{title}</span>
        )}
      </td>
      <td className="r num">
        {live ? (
          <span key={live.at} className={`tick ${live.dir ?? ""}`}>
            {fmtPrice(live.p)}
          </span>
        ) : (
          fmtPrice(row.priceUsd)
        )}
      </td>
      <td className={`r num ${changeClass(row.change24hPct)}`}>{fmtPct(row.change24hPct)}</td>
      <td className="r hide-sm muted small">{row.sub}</td>
    </tr>
  );
}
