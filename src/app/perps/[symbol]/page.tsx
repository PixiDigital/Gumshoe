import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AskButton } from "@/components/AskWidget";
import { Footer, Header } from "@/components/Chrome";
import { LiveRefresh } from "@/components/LiveRefresh";
import { coinIdForSymbol, getDerivatives, getNewsFor } from "@/lib/coingecko/onchain";
import { NewsSection } from "@/components/NewsGrid";
import { changeClass, fmtPct, fmtPrice, fmtUsd } from "@/lib/format";

export const dynamic = "force-dynamic";

const SYM = /^[A-Z0-9._-]{1,30}$/i;
type Params = { params: Promise<{ symbol: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { symbol } = await params;
  return { title: `${decodeURIComponent(symbol).toUpperCase()} perpetuals` };
}

const n = (v: unknown) => {
  const x = typeof v === "number" ? v : Number(v);
  return v === null || v === undefined || v === "" || !Number.isFinite(x) ? null : x;
};

export default async function PerpPage({ params }: Params) {
  const { symbol: raw } = await params;
  const symbol = decodeURIComponent(raw).toUpperCase();
  if (!SYM.test(symbol)) notFound();

  const [all, coinId] = await Promise.all([getDerivatives(), coinIdForSymbol(symbol)]);
  const news = coinId ? await getNewsFor(coinId, 8) : null;
  const markets = (all ?? [])
    .filter((t) => t.contract_type === "perpetual" && (t.index_id ?? "").toUpperCase() === symbol)
    .map((t) => ({
      market: t.market,
      pair: t.symbol,
      price: n(t.price),
      change: n(t.price_percentage_change_24h),
      funding: n(t.funding_rate),
      oi: n(t.open_interest),
      vol: n(t.volume_24h),
      basis: n(t.basis),
    }))
    .sort((a, b) => (b.vol ?? 0) - (a.vol ?? 0));

  if (all && markets.length === 0) notFound();

  const totalVol = markets.reduce((s, m) => s + (m.vol ?? 0), 0);
  const totalOi = markets.reduce((s, m) => s + (m.oi ?? 0), 0);
  const fundings = markets.map((m) => m.funding).filter((f): f is number => f !== null);
  const avgFunding = fundings.length ? fundings.reduce((s, f) => s + f, 0) / fundings.length : null;
  const top = markets[0];

  const fundingText =
    avgFunding === null
      ? "Funding data is not available."
      : avgFunding > 0
        ? `Funding is positive on average (${avgFunding.toFixed(4)}%). Traders betting on a rise (longs) are paying those betting on a fall (shorts). The market leans bullish.`
        : avgFunding < 0
          ? `Funding is negative on average (${avgFunding.toFixed(4)}%). Shorts are paying longs. The market leans bearish.`
          : "Funding is flat. Neither side is paying the other.";

  return (
    <>
      <Header active="perps" />
      <LiveRefresh seconds={60} />
      <main className="container page stack">
        {!all ? (
          <div className="notice warn" role="alert">
            Perps data is not available right now.
          </div>
        ) : (
          <>
            <section className="panel verdict CAUTION rise" aria-labelledby="perp-title">
              <div style={{ display: "flex", flexWrap: "wrap", gap: 20, justifyContent: "space-between", alignItems: "flex-end" }}>
                <div>
                  <span className="pill">Perpetual futures</span>
                  <h1 id="perp-title" className="token-symbol" style={{ marginTop: 10 }}>
                    {symbol}
                  </h1>
                  <div className="display" style={{ fontSize: 34, fontWeight: 700, marginTop: 6 }}>
                    {fmtPrice(top?.price ?? null)} <span className={`small ${changeClass(top?.change ?? null)}`}>{fmtPct(top?.change ?? null)} 24h</span>
                  </div>
                </div>
                <div className="actions">
                  <Link className="btn" href={`/check?q=${encodeURIComponent(symbol)}`}>
                    Check the {symbol} token
                  </Link>
                  <AskButton question={`Explain ${symbol} perps funding and open interest right now`} />
                </div>
              </div>
              <ul className="reasons">
                <li className="reason">
                  <span className="dot bad" aria-hidden="true" />
                  <span>Perps use leverage. A small price move can wipe out your whole position. Most beginners lose money on them.</span>
                </li>
                <li className="reason">
                  <span className={`dot ${avgFunding !== null && Math.abs(avgFunding) > 0.05 ? "bad" : "warn"}`} aria-hidden="true" />
                  <span>{fundingText}</span>
                </li>
                <li className="reason">
                  <span className="dot good" aria-hidden="true" />
                  <span>
                    {markets.length} markets trade it, with {fmtUsd(totalVol)} volume in 24h and {fmtUsd(totalOi)} in open positions.
                  </span>
                </li>
              </ul>
            </section>

            <section className="stats rise rise-2" aria-label="Key numbers">
              <div className="stat">
                <div className="label">Volume 24h</div>
                <div className="stat-value num">{fmtUsd(totalVol)}</div>
              </div>
              <div className="stat">
                <div className="label">Open interest</div>
                <div className="stat-value num">{fmtUsd(totalOi)}</div>
              </div>
              <div className="stat">
                <div className="label">Avg funding</div>
                <div className="stat-value num">{avgFunding === null ? "–" : `${avgFunding.toFixed(4)}%`}</div>
              </div>
              <div className="stat">
                <div className="label">Markets</div>
                <div className="stat-value num">{markets.length}</div>
              </div>
            </section>

            <section className="panel rise rise-3" aria-labelledby="h-markets">
              <div className="panel-head">
                <div className="panel-title">
                  <h2 id="h-markets" className="h-card">
                    Where it trades
                  </h2>
                </div>
              </div>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Exchange</th>
                      <th className="r">Price</th>
                      <th className="r">Funding</th>
                      <th className="r hide-sm">Open interest</th>
                      <th className="r hide-sm">Volume 24h</th>
                    </tr>
                  </thead>
                  <tbody>
                    {markets.slice(0, 40).map((m) => (
                      <tr key={`${m.market}-${m.pair}`}>
                        <td>
                          <div className="cell-title">{m.market}</div>
                          <div className="cell-sub">{m.pair}</div>
                        </td>
                        <td className="r num">{fmtPrice(m.price)}</td>
                        <td className={`r num ${m.funding !== null && m.funding < 0 ? "down" : ""}`}>{m.funding === null ? "–" : `${m.funding.toFixed(4)}%`}</td>
                        <td className="r num hide-sm">{fmtUsd(m.oi)}</td>
                        <td className="r num hide-sm">{fmtUsd(m.vol)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="panel rise rise-4" aria-labelledby="h-perps-what">
              <div className="panel-title" style={{ marginBottom: 10 }}>
                <h2 id="h-perps-what" className="h-card">
                  What are perps?
                </h2>
              </div>
              <p className="muted" style={{ margin: 0, lineHeight: 1.65 }}>
                A perpetual future is a bet on the price of {symbol} that never expires. You do not own {symbol}. <b>Funding</b> is a small fee that one side pays the other
                every few hours to keep the perp price close to the real price. <b>Open interest</b> is the total value of bets that are still open.
              </p>
            </section>
            <NewsSection news={news ?? []} checked={news !== null} title={`News about ${symbol}`} emptyText={`No recent news about ${symbol}.`} />
          </>
        )}
      </main>
      <Footer />
    </>
  );
}
