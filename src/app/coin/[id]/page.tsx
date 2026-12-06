import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Footer, Header } from "@/components/Chrome";
import { LiveCoinPrice } from "@/components/LiveCoinPrice";
import { LiveRefresh } from "@/components/LiveRefresh";
import { NewsSection } from "@/components/NewsGrid";
import { PriceChart } from "@/components/PriceChart";
import { getCoin } from "@/lib/coingecko/coin";
import { getNewsFor } from "@/lib/coingecko/onchain";
import { changeClass, fmtPct, fmtPrice, fmtUsd } from "@/lib/format";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

const load = cache((id: string) => getCoin(id));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const c = await load(decodeURIComponent(id)).catch(() => null);
  return c
    ? { title: `${c.name} (${c.symbol}) price`, description: `${c.name} price today, chart, market cap, supply and the latest ${c.name} news.` }
    : { title: "Coin" };
}

const supply = (n: number | null, symbol: string) => (n === null ? "–" : `${Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }).format(n)} ${symbol}`);
const date = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "");

export default async function CoinPage({ params }: Params) {
  const { id: raw } = await params;
  const id = decodeURIComponent(raw);
  const c = await load(id).catch(() => null);
  if (!c) notFound();
  const news = await getNewsFor(c.id, 9).catch(() => null);

  // Where today's price sits between the 24h low and high (0-100).
  const range = c.low24h !== null && c.high24h !== null && c.price !== null && c.high24h > c.low24h ? Math.min(100, Math.max(0, ((c.price - c.low24h) / (c.high24h - c.low24h)) * 100)) : null;
  const about = c.about.split(/\n\s*\n/).filter(Boolean).slice(0, 4);
  const links = [
    { href: c.homepage, label: "Website" },
    { href: c.whitepaper, label: "Whitepaper" },
    { href: c.explorer, label: "Explorer" },
    { href: c.twitter, label: "X (Twitter)" },
  ].filter((l): l is { href: string; label: string } => !!l.href);

  const stats: { label: string; value: React.ReactNode }[] = [
    { label: "Market cap", value: fmtUsd(c.marketCap) },
    { label: "Fully diluted valuation", value: fmtUsd(c.fdv) },
    { label: "24h trading volume", value: fmtUsd(c.volume24h) },
    { label: "Circulating supply", value: supply(c.circulating, c.symbol) },
    { label: "Total supply", value: supply(c.totalSupply, c.symbol) },
    { label: "Max supply", value: c.maxSupply === null ? "No limit" : supply(c.maxSupply, c.symbol) },
    {
      label: "All-time high",
      value: (
        <>
          {fmtPrice(c.ath)} <span className={`tiny ${changeClass(c.athChange)}`}>{fmtPct(c.athChange)}</span>
          {c.athDate ? <div className="muted tiny">{date(c.athDate)}</div> : null}
        </>
      ),
    },
    {
      label: "All-time low",
      value: (
        <>
          {fmtPrice(c.atl)} <span className={`tiny ${changeClass(c.atlChange)}`}>{fmtPct(c.atlChange)}</span>
          {c.atlDate ? <div className="muted tiny">{date(c.atlDate)}</div> : null}
        </>
      ),
    },
  ];

  return (
    <>
      <Header active="top" />
      <LiveRefresh seconds={60} />
      <main className="container page stack">
        <div className="coin-layout">
          <section className="panel coin-side rise" aria-labelledby="coin-title">
            <div className="token-row">
              {c.image ? <img className="token-img" src={c.image} alt="" width={40} height={40} /> : <span className="token-img" aria-hidden="true" />}
              <div style={{ minWidth: 0 }}>
                <h1 id="coin-title" className="token-symbol" style={{ margin: 0 }}>
                  {c.name} <span className="muted">{c.symbol}</span>
                </h1>
                {c.rank ? <span className="pill">#{c.rank}</span> : null}
              </div>
            </div>

            <LiveCoinPrice id={c.id} initial={c.price} initialChange={c.change24h} />

            {range !== null ? (
              <div className="coin-range" aria-label="24 hour range">
                <div className="coin-range-bar">
                  <span style={{ width: `${range}%` }} />
                </div>
                <div className="coin-range-labels num small">
                  <span>{fmtPrice(c.low24h)}</span>
                  <span className="muted">24h range</span>
                  <span>{fmtPrice(c.high24h)}</span>
                </div>
              </div>
            ) : null}

            <dl className="coin-stats">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="muted">{s.label}</dt>
                  <dd className="num">{s.value}</dd>
                </div>
              ))}
            </dl>

            <div className="coin-changes">
              {[
                ["7d", c.change7d],
                ["30d", c.change30d],
                ["1y", c.change1y],
              ].map(([label, v]) => (
                <div key={label as string}>
                  <span className="label">{label}</span>
                  <b className={`num ${changeClass(v as number | null)}`}>{fmtPct(v as number | null)}</b>
                </div>
              ))}
            </div>
          </section>

          <section className="panel rise rise-2" style={{ display: "flex", flexDirection: "column" }} aria-label="Price chart">
            <PriceChart source={{ coin: c.id }} title={`${c.name} price`} unavailable={["1m"]} />
          </section>
        </div>

        {about.length || links.length || c.categories.length ? (
          <section className="panel rise rise-3" aria-labelledby="h-about">
            <h2 id="h-about" className="h-card" style={{ marginTop: 0 }}>
              About {c.name}
            </h2>
            {c.categories.length ? (
              <div className="coin-tags">
                {c.categories.map((t) => (
                  <span key={t} className="pill">
                    {t}
                  </span>
                ))}
              </div>
            ) : null}
            {about.map((p, i) => (
              <p key={i} className="coin-about">
                {p}
              </p>
            ))}
            {links.length ? (
              <div className="actions">
                {links.map((l) => (
                  <a key={l.label} className="btn btn-sm" href={l.href} target="_blank" rel="noopener noreferrer nofollow">
                    {l.label} ↗
                  </a>
                ))}
              </div>
            ) : null}
          </section>
        ) : null}

        <NewsSection news={news ?? []} checked title={`${c.name} news`} emptyText={news === null ? "News is not available right now." : `No recent ${c.name} news.`} />

        <p className="muted tiny" style={{ margin: 0 }}>
          Not financial advice.
        </p>
      </main>
      <Footer />
    </>
  );
}
