"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { subscribeLive } from "@/lib/live-client";
import type { PairRow } from "@/lib/terminal";
import { age, compact, fmtPrice, Pct, TokenIcon } from "./bits";

type LivePrice = { p: number; dir: "up" | "down" | null; at: number };

/**
 * The Terminal pairs table, kept live in the browser:
 * - prices of most pairs move with every swap, streamed from Solana (about 0.5 s);
 * - the whole list reloads every `pollSeconds` (new pairs appear at the top, highlighted).
 */
export function LivePairsTable({ initialRows, offset, query, pollSeconds }: { initialRows: PairRow[]; offset: number; query: string; pollSeconds: number }) {
  const [rows, setRows] = useState(initialRows);
  const [prices, setPrices] = useState<Record<string, LivePrice>>({});
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const [streaming, setStreaming] = useState(false);
  const known = useRef(new Set(initialRows.map((r) => r.pool)));

  // A new page or tab brings new server rows.
  const [prevInitial, setPrevInitial] = useState(initialRows);
  if (prevInitial !== initialRows) {
    setPrevInitial(initialRows);
    setRows(initialRows);
  }
  // Server rows count as seen, so they are not highlighted as new.
  useEffect(() => {
    initialRows.forEach((r) => known.current.add(r.pool));
  }, [initialRows]);

  // List reload; rows the visitor has not seen yet are highlighted for a few seconds.
  useEffect(() => {
    let alive = true;
    const reload = async () => {
      if (document.hidden) return;
      try {
        const res = await fetch(`/api/terminal/pairs?${query}`, { cache: "no-store" });
        if (!res.ok) return;
        const { rows: next } = (await res.json()) as { rows?: PairRow[] };
        if (!alive || !next?.length) return;
        const added = next.filter((r) => !known.current.has(r.pool)).map((r) => r.pool);
        next.forEach((r) => known.current.add(r.pool));
        setRows(next);
        if (added.length) {
          setFresh(new Set(added));
          setTimeout(() => alive && setFresh(new Set()), 4000);
        }
      } catch {
        /* keep the last rows */
      }
    };
    const timer = setInterval(reload, pollSeconds * 1000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [query, pollSeconds]);

  // Swap stream for the pairs on this page (closed while the tab is hidden).
  useEffect(
    () =>
      subscribeLive(
        query,
        (t) =>
          setPrices((prev) => {
            const old = prev[t.pool];
            const dir = old ? (t.p > old.p ? "up" : t.p < old.p ? "down" : old.dir) : null;
            return { ...prev, [t.pool]: { p: t.p, dir, at: t.t } };
          }),
        (state) => setStreaming(state === "live"),
      ),
    [query],
  );

  return (
    <>
      <div className="panel term-panel">
        <div className="table-wrap">
          <table className="table term-table">
            <thead>
              <tr>
                <th className="r hide-sm">#</th>
                <th>Pair</th>
                <th className="r">Price</th>
                <th className="r hide-sm">5m</th>
                <th className="r hide-sm">1h</th>
                <th className="r hide-sm">6h</th>
                <th className="r">24h</th>
                <th className="r">Volume</th>
                <th className="r hide-sm">Txns</th>
                <th className="r hide-sm">Liquidity</th>
                <th className="r hide-sm">FDV</th>
                <th className="r hide-sm">Age</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => {
                const sym = r.base?.symbol ?? r.name.split("/")[0]?.trim() ?? "?";
                const live = prices[r.pool];
                return (
                  <tr key={r.pool} className={fresh.has(r.pool) ? "row-new" : undefined}>
                    <td className="r muted tiny hide-sm">{offset + i + 1}</td>
                    <td>
                      <Link className="pair-cell" href={`/terminal/${r.pool}`}>
                        <TokenIcon src={r.base?.image} symbol={sym} />
                        <span>
                          <span className="pair-name">
                            <b>{sym}</b>
                            <span className="muted">/{r.quote?.symbol ?? r.name.split("/")[1]?.trim() ?? "?"}</span>
                          </span>
                          <span className="cell-sub">
                            {r.dex ?? "DEX"} · {r.base?.name ?? r.name}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className="r num">
                      {live ? (
                        <span key={live.at} className={`tick ${live.dir ?? ""}`}>
                          {fmtPrice(live.p)}
                        </span>
                      ) : (
                        fmtPrice(r.priceUsd)
                      )}
                    </td>
                    <td className="r num hide-sm">
                      <Pct v={r.change.m5} />
                    </td>
                    <td className="r num hide-sm">
                      <Pct v={r.change.h1} />
                    </td>
                    <td className="r num hide-sm">
                      <Pct v={r.change.h6} />
                    </td>
                    <td className="r num">
                      <Pct v={r.change.h24} bold />
                    </td>
                    <td className="r num">{compact(r.volume24h)}</td>
                    <td className="r num hide-sm">{r.txns24h.toLocaleString("en-US")}</td>
                    <td className="r num hide-sm">{compact(r.liquidityUsd)}</td>
                    <td className="r num hide-sm">{compact(r.fdvUsd)}</td>
                    <td className="r num muted hide-sm" suppressHydrationWarning>
                      {age(r.createdAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
      <p className="muted tiny" style={{ margin: 0 }}>
        {streaming ? (
          <span className="live-badge" title="Swaps streamed from Solana">
            {" "}LIVE
          </span>
        ) : null}{" "}
        Prices move with every swap on Solana; the list itself refreshes every {pollSeconds} seconds. Lists leave out pools with
        very low liquidity. Not financial advice.
      </p>
    </>
  );
}
