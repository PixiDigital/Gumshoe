import Link from "next/link";
import { fmtPrice, fmtUsd } from "@/lib/format";
import type { Mover } from "@/lib/ta/movers";

function pc(v: number | null) {
  if (v === null) return <span className="muted">–</span>;
  return (
    <span className={v >= 0 ? "up" : "down"}>
      {v >= 0 ? "+" : ""}
      {v.toFixed(1)}%
    </span>
  );
}

export function MoversTable({ rows, locked, kind }: { rows: Mover[]; locked: number; kind: "pump" | "dump" }) {
  return (
    <div className="table-wrap">
      <table className="table movers">
        <thead>
          <tr>
            <th>Token</th>
            <th className="r">5m</th>
            <th className="r">1h</th>
            <th className="r hide-sm">6h</th>
            <th className="r hide-sm">Volume 1h</th>
            <th className="r">Vol vs usual</th>
            <th className="r hide-sm">Buys / sells 1h</th>
            <th className="r hide-sm">Liquidity</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((m) => {
            const young = m.ageHours !== null && m.ageHours < 24;
            return (
              <tr key={m.address}>
                <td>
                  <Link className="token-cell row-link" href={`/t/${m.address}`} prefetch={false}>
                    {m.image ? (
                      <img src={m.image} alt="" width={24} height={24} loading="lazy" />
                    ) : (
                      <span className="token-fallback" aria-hidden>
                        {m.symbol.slice(0, 1)}
                      </span>
                    )}
                    <span>
                      <span className="cell-title" style={{ display: "block" }}>
                        {m.symbol} {young ? <span className="mini-flag">New pool</span> : null}
                      </span>
                      <span className="cell-sub" style={{ display: "block" }}>
                        {fmtPrice(m.priceUsd)} · {m.name}
                      </span>
                    </span>
                  </Link>
                </td>
                <td className="r num">{pc(m.m5)}</td>
                <td className="r num">
                  <b>{pc(m.h1)}</b>
                </td>
                <td className="r num hide-sm">{pc(m.h6)}</td>
                <td className="r num hide-sm">{fmtUsd(m.volumeH1)}</td>
                <td className="r num">
                  {m.volumeSpike === null ? "–" : <span className={m.volumeSpike >= 2 ? "spike" : undefined}>{m.volumeSpike.toFixed(1)}x</span>}
                </td>
                <td className="r num hide-sm">
                  <span className="up">{m.buysH1}</span> / <span className="down">{m.sellsH1}</span>
                </td>
                <td className="r num hide-sm">{fmtUsd(m.liquidityUsd)}</td>
              </tr>
            );
          })}
          {Array.from({ length: locked }, (_, i) => (
            <tr key={`l${i}`} className="locked-row" aria-hidden>
              <td>
                <span className="token-cell">
                  <span className="token-fallback">?</span>
                  <span className="blur-text">Locked token</span>
                </span>
              </td>
              {Array.from({ length: 7 }, (_, j) => (
                <td key={j} className={`r blur-text${[2, 3, 5, 6].includes(j) ? " hide-sm" : ""}`}>
                  {kind === "pump" ? "+00.0%" : "−00.0%"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
