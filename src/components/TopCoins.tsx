"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { TopCoin, TopPage, TrendingCoin } from "@/lib/coingecko/markets";
import { changeClass, fmtPct, fmtPrice } from "@/lib/format";

const REFRESH_MS = 30_000;
const coinUrl = (id: string) => `/coin/${encodeURIComponent(id)}`;

const usd = (n: number | null, digits = 0) =>
  n === null ? "–" : `$${n.toLocaleString("en-US", { maximumFractionDigits: digits, minimumFractionDigits: 0 })}`;
const compact = (n: number | null) => (n === null ? "–" : `$${Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 3 }).format(n)}`);

/**
 * Top 100 cryptocurrencies by market cap with the market overview, trending coins and the
 * biggest gainers. Reloads every 30 s; prices that changed flash green or orange. Each coin opens its own page.
 */
export function TopCoins({ initial }: { initial: TopPage }) {
  const [data, setData] = useState(initial);
  const [moves, setMoves] = useState<Record<string, { dir: "up" | "down"; at: number }>>({});
  const last = useRef(initial);

  useEffect(() => {
    let alive = true;
    const reload = async () => {
      if (document.hidden) return;
      try {
        const res = await fetch("/api/top", { cache: "no-store" });
        if (!res.ok) return;
        const next = (await res.json()) as TopPage;
        if (!alive || !next.coins?.length) return;
        const before = new Map(last.current.coins.map((c) => [c.id, c.price]));
        const changed: Record<string, { dir: "up" | "down"; at: number }> = {};
        for (const c of next.coins) {
          const old = before.get(c.id);
          if (old != null && c.price != null && old !== c.price) changed[c.id] = { dir: c.price > old ? "up" : "down", at: next.at };
        }
        last.current = next;
        setData(next);
        setMoves(changed);
      } catch {
        /* keep the last data */
      }
    };
    const timer = setInterval(reload, REFRESH_MS);
    const onVisible = () => !document.hidden && reload();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      alive = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  const o = data.overview;
  return (
    <>
      <section className="top-cards">
        <div className="panel top-card">
          <h2 className="h-card">Market overview</h2>
          <dl className="top-overview">
            <div>
              <dt className="label">Market cap</dt>
              <dd className="num">
                {compact(o?.marketCap ?? null)} <span className={changeClass(o?.marketCapChange24h ?? null)}>{fmtPct(o?.marketCapChange24h ?? null)}</span>
              </dd>
            </div>
            <div>
              <dt className="label">24h volume</dt>
              <dd className="num">{compact(o?.volume24h ?? null)}</dd>
            </div>
            <div>
              <dt className="label">BTC dominance</dt>
              <dd className="num">{o?.btcDominance != null ? `${o.btcDominance.toFixed(1)}%` : "–"}</dd>
            </div>
            <div>
              <dt className="label">ETH dominance</dt>
              <dd className="num">{o?.ethDominance != null ? `${o.ethDominance.toFixed(1)}%` : "–"}</dd>
            </div>
          </dl>
        </div>
        <MiniList title="Trending" coins={data.trending} empty="Trending coins are not available right now." />
        <MiniList title="Top gainers 24h" coins={data.gainers} empty="Gainers are not available right now." />
      </section>

      <div className="panel term-panel">
        <div className="table-wrap">
          <table className="table term-table top-table">
            <thead>
              <tr>
                <th className="r">#</th>
                <th>Coin</th>
                <th className="r">Price</th>
                <th className="r hide-sm">1h</th>
                <th className="r">24h</th>
                <th className="r hide-sm">7d</th>
                <th className="r hide-sm">24h volume</th>
                <th className="r">Market cap</th>
                <th className="r hide-sm">Last 7 days</th>
              </tr>
            </thead>
            <tbody>
              {data.coins.map((c) => (
                <Row key={c.id} c={c} move={moves[c.id]} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

function Row({ c, move }: { c: TopCoin; move: { dir: "up" | "down"; at: number } | undefined }) {
  return (
    <tr>
      <td className="r muted tiny">{c.rank ?? "–"}</td>
      <td>
        <Link className="pair-cell" href={coinUrl(c.id)} prefetch={false}>
          {c.image ? <img src={c.image} alt="" width={26} height={26} loading="lazy" className="tok-ico" /> : <span className="token-fallback tok-ico" aria-hidden />}
          <span className="pair-name">
            <b>{c.name}</b> <span className="muted">{c.symbol}</span>
          </span>
        </Link>
      </td>
      <td className="r num">
        {move ? (
          <span key={move.at} className={`tick ${move.dir}`}>
            {fmtPrice(c.price)}
          </span>
        ) : (
          fmtPrice(c.price)
        )}
      </td>
      <td className={`r num hide-sm ${changeClass(c.change1h)}`}>{fmtPct(c.change1h)}</td>
      <td className={`r num ${changeClass(c.change24h)}`}>
        <b>{fmtPct(c.change24h)}</b>
      </td>
      <td className={`r num hide-sm ${changeClass(c.change7d)}`}>{fmtPct(c.change7d)}</td>
      <td className="r num hide-sm">{usd(c.volume24h)}</td>
      <td className="r num">{usd(c.marketCap)}</td>
      <td className="r hide-sm">
        <Spark points={c.spark} up={(c.change7d ?? 0) >= 0} />
      </td>
    </tr>
  );
}

function MiniList({ title, coins, empty }: { title: string; coins: TrendingCoin[]; empty: string }) {
  return (
    <div className="panel top-card">
      <h2 className="h-card">{title}</h2>
      {coins.length ? (
        <ul className="top-mini">
          {coins.map((c) => (
            <li key={c.id}>
              <Link href={coinUrl(c.id)} prefetch={false} className="pair-cell">
                {c.image ? <img src={c.image} alt="" width={22} height={22} loading="lazy" className="tok-ico" /> : null}
                <span className="top-mini-name">{c.name}</span>
              </Link>
              <span className="num">
                {fmtPrice(c.price)} <span className={changeClass(c.change24h)}>{fmtPct(c.change24h)}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted small">{empty}</p>
      )}
    </div>
  );
}

/** A small 7-day line, green when the week is up and orange when it is down. */
function Spark({ points, up }: { points: number[]; up: boolean }) {
  if (points.length < 2) return <span className="muted">–</span>;
  const w = 120;
  const h = 36;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const d = points.map((p, i) => `${((i / (points.length - 1)) * w).toFixed(1)},${(h - ((p - min) / span) * (h - 4) - 2).toFixed(1)}`).join(" ");
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden className="spark">
      <polyline points={d} fill="none" stroke={up ? "var(--green)" : "var(--orange)"} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  );
}
