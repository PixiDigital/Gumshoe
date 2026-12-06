import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { PriceChart } from "@/components/PriceChart";
import { AskButton } from "@/components/AskWidget";
import { Footer, Header } from "@/components/Chrome";
import { LiveRefresh } from "@/components/LiveRefresh";
import { getLatestNews, getNewsFor, getRwa } from "@/lib/coingecko/onchain";
import { NewsSection } from "@/components/NewsGrid";
import { changeClass, fmtPct, fmtPrice, fmtUsd, timeAgo } from "@/lib/format";
import { shortAddress } from "@/lib/solana/address";

export const dynamic = "force-dynamic";

const ID = /^[a-z0-9._-]{1,100}$/i;
type Params = { params: Promise<{ id: string }> };

const load = cache(async (id: string) => (ID.test(id) ? getRwa(id) : null));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const a = await load(decodeURIComponent(id));
  return { title: a ? `${a.name} (tokenized ${a.asset_type})` : "Tokenized asset" };
}

const CHAIN_NAMES: Record<string, string> = { solana: "Solana", ethereum: "Ethereum", "arbitrum-one": "Arbitrum", base: "Base", "binance-smart-chain": "BNB Chain", "polygon-pos": "Polygon" };

export default async function AssetPage({ params }: Params) {
  const { id: raw } = await params;
  const id = decodeURIComponent(raw);
  const a = await load(id);
  if (!a) notFound();

  const m = a.tokenized_market_data ?? {};
  const typeLabel = a.asset_type === "etf" ? "ETF" : a.asset_type;
  const tokens = a.tokens ?? [];
  const solanaTokens = tokens.filter((t) => t.platforms?.solana);
  const issuers = [...new Set(tokens.map((t) => t.issuer_details?.name).filter(Boolean))] as string[];
  const vol = m.total_volume ?? null;

  // News: first try the tokenized versions' coin ids, then fall back to general crypto news.
  let news = null as Awaited<ReturnType<typeof getNewsFor>>;
  for (const t of tokens.slice(0, 3)) {
    const n = await getNewsFor(t.id, 8);
    if (n?.length) {
      news = n;
      break;
    }
  }
  const specificNews = !!news?.length;
  if (!specificNews) news = await getLatestNews(8);

  const notes: Array<{ tone: "good" | "warn" | "bad"; text: string }> = [];
  if (vol !== null) {
    if (vol < 50_000) notes.push({ tone: "bad", text: `Very little trading: ${fmtUsd(vol)} in 24h across all tokenized versions. Selling can be hard.` });
    else if (vol < 1_000_000) notes.push({ tone: "warn", text: `Moderate trading: ${fmtUsd(vol)} in 24h across all tokenized versions.` });
    else notes.push({ tone: "good", text: `Actively traded: ${fmtUsd(vol)} in 24h across all tokenized versions.` });
  }
  if (issuers.length) notes.push({ tone: "warn", text: `You rely on the issuer${issuers.length > 1 ? "s" : ""} (${issuers.slice(0, 3).join(", ")}) to hold the real asset. If an issuer fails, the token can lose value.` });
  notes.push({ tone: "warn", text: "The token price can drift from the real market, especially when the stock market is closed." });
  if (solanaTokens.length) notes.push({ tone: "good", text: `Available on Solana as ${solanaTokens.length} token${solanaTokens.length > 1 ? "s" : ""}. You can run a full risk check on each one below.` });
  else notes.push({ tone: "warn", text: "No Solana version is listed for this asset." });

  return (
    <>
      <Header active="explore" />
      <LiveRefresh seconds={60} />
      <main className="container page stack">
        <div className="layout-report">
          <section className="panel verdict CAUTION rise" style={{ ["--tone" as string]: "var(--yellow)" }} aria-labelledby="asset-title">
            <div className="token-row">
              {a.image?.large ? <img className="token-img" src={a.image.large} alt="" width={44} height={44} /> : <span className="token-img" aria-hidden="true" />}
              <div style={{ minWidth: 0 }}>
                <h1 id="asset-title" className="token-symbol">
                  {a.name}
                </h1>
                <div className="token-meta">
                  <span className="pill">Tokenized {typeLabel}</span>
                  <span>{a.symbol.toUpperCase()}</span>
                </div>
              </div>
            </div>
            <div>
              <div className="display" style={{ fontSize: 40, fontWeight: 700 }}>
                {fmtPrice(m.current_price ?? null)}
              </div>
              <div className="small">
                <span className={changeClass(m.price_change_percentage_24h ?? null)}>{fmtPct(m.price_change_percentage_24h ?? null)} 24h</span>
                {" · "}
                <span className={changeClass(m.price_change_percentage_7d_in_currency ?? null)}>{fmtPct(m.price_change_percentage_7d_in_currency ?? null)} 7d</span>
              </div>
            </div>
            <div>
              <p className="label" style={{ marginBottom: 10 }}>
                What to know
              </p>
              <ul className="reasons">
                {notes.map((n) => (
                  <li key={n.text} className="reason">
                    <span className={`dot ${n.tone}`} aria-hidden="true" />
                    <span>{n.text}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="actions">
              <AskButton question={`What should I know before buying tokenized ${a.name}?`} />
            </div>
            <div className="muted tiny">Prices are for the tokenized versions, not the stock exchange. Not financial advice.{m.last_updated ?? a.last_updated ? ` Updated ${timeAgo(m.last_updated ?? a.last_updated ?? null)}.` : ""}</div>
          </section>

          <section className="panel rise rise-2" style={{ display: "flex", flexDirection: "column" }} aria-label="Price chart">
            <PriceChart source={{ rwa: a.id }} title="Tokenized price" note="tokenized price, all chains" unavailable={["1m"]} />
          </section>
        </div>

        <section className="stats rise rise-2" aria-label="Key numbers">
          <div className="stat">
            <div className="label">Market cap</div>
            <div className="stat-value num">{fmtUsd(m.market_cap ?? null)}</div>
          </div>
          <div className="stat">
            <div className="label">Volume 24h</div>
            <div className="stat-value num">{fmtUsd(vol)}</div>
          </div>
          <div className="stat">
            <div className="label">24h range</div>
            <div className="stat-value num" style={{ fontSize: 18 }}>
              {fmtPrice(m.low_24h ?? null)} – {fmtPrice(m.high_24h ?? null)}
            </div>
          </div>
          <div className="stat">
            <div className="label">30d change</div>
            <div className={`stat-value num ${changeClass(m.price_change_percentage_30d_in_currency ?? null)}`}>{fmtPct(m.price_change_percentage_30d_in_currency ?? null)}</div>
          </div>
          <div className="stat">
            <div className="label">Perps open interest</div>
            <div className="stat-value num">{fmtUsd(a.perps_market_data?.open_interest_24h ?? null)}</div>
          </div>
        </section>

        <section className="panel rise rise-3" aria-labelledby="h-tokens">
          <div className="panel-head">
            <div className="panel-title">
              <h2 id="h-tokens" className="h-card">
                Tokenized versions
              </h2>
            </div>
            <span className="muted tiny">{tokens.length} listed</span>
          </div>
          {tokens.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Token</th>
                    <th>Issuer</th>
                    <th>Chains</th>
                    <th className="r">Solana</th>
                  </tr>
                </thead>
                <tbody>
                  {tokens.map((t) => {
                    const chains = Object.entries(t.platforms ?? {}).filter(([, v]) => v);
                    const sol = t.platforms?.solana;
                    return (
                      <tr key={t.id}>
                        <td>
                          <div className="cell-title">{t.symbol.toUpperCase()}</div>
                          <div className="cell-sub">{t.name}</div>
                        </td>
                        <td className="small">{t.issuer_details?.name ?? "–"}</td>
                        <td className="small muted">{chains.map(([c]) => CHAIN_NAMES[c] ?? c).join(", ") || "–"}</td>
                        <td className="r">
                          {sol ? (
                            <Link className="btn btn-sm" href={`/t/${sol}`} prefetch={false}>
                              Check {shortAddress(sol)}
                            </Link>
                          ) : (
                            <span className="muted small">–</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="muted">No token list available.</p>
          )}
        </section>

        <section className="panel rise rise-4" aria-labelledby="h-what">
          <div className="panel-title" style={{ marginBottom: 10 }}>
            <h2 id="h-what" className="h-card">
              What is a tokenized {typeLabel}?
            </h2>
          </div>
          <p className="muted" style={{ margin: 0, lineHeight: 1.65 }}>
            It is a crypto token that follows the price of a real {typeLabel}. A company (the issuer) holds the real asset and creates tokens backed by it. You can trade it any time
            with a crypto wallet, but you usually do not get shareholder rights, and you depend on the issuer being honest and solvent.
          </p>
        </section>
        <NewsSection
          news={news ?? []}
          checked={news !== null}
          title={specificNews ? `News about ${a.name}` : "Latest crypto news"}
          note={specificNews ? undefined : `No news tagged to tokenized ${a.name} right now, so here is the latest crypto news.`}
          emptyText="No news right now."
        />
      </main>
      <Footer />
    </>
  );
}
