import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { AskButton } from "@/components/AskWidget";
import { Footer, Header } from "@/components/Chrome";
import { LiveRefresh } from "@/components/LiveRefresh";
import { CopyPill } from "@/components/CopyPill";
import { Gauge } from "@/components/Gauge";
import { NewsSection } from "@/components/NewsGrid";
import { PriceChart } from "@/components/PriceChart";
import { Skeleton } from "@/components/analysis/AnalysisChrome";
import { TokenAnalysis, TokenAnalysisLocked } from "@/components/analysis/TokenAnalysis";
import { analyzePool } from "@/lib/ta/server";
import { Suspense } from "react";
import { ShareActions } from "@/components/ShareActions";
import { FundingSection, FundingSectionLocked } from "@/components/FundingSection";
import { getCachedFunding, type FundingAnalysis } from "@/lib/funding";
import { CheckGate } from "@/components/wallet/CheckGate";
import { currentWallet, isShareCode, shareCode, visitorId } from "@/lib/auth/session";
import { hasChecked, isPaid, viewerId } from "@/lib/meter";
import { MissingApiKeyError } from "@/lib/coingecko/http";
import { LivePrice } from "@/components/LivePrice";
import { changeClass, fmtCount, fmtPct, fmtUsd, ticker, timeAgo } from "@/lib/format";
import { buildReport, TokenNotFoundError, type TokenReport } from "@/lib/report";
import { estimateSellImpactPct, LEVEL_LABEL, SAMPLE_SELL_USD, type ReasonTone } from "@/lib/risk/score";
import { isSolanaAddress, shortAddress } from "@/lib/solana/address";
import { JUPITER_SWAP, reportUrl, SOLSCAN_TOKEN } from "@/lib/site";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ address: string }> };

const getReport = cache(async (address: string): Promise<TokenReport | "not_found" | "no_key" | "error"> => {
  if (!isSolanaAddress(address)) return "not_found";
  try {
    return await buildReport(address);
  } catch (err) {
    if (err instanceof TokenNotFoundError) return "not_found";
    if (err instanceof MissingApiKeyError) return "no_key";
    console.error("report failed", address, err instanceof Error ? err.message : err);
    return "error";
  }
});

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { address } = await params;
  const r = await getReport(address);
  if (typeof r === "string") return { title: "Token check" };
  const title = `${ticker(r.symbol)} · ${r.name}`;
  const description = `Price, chart, pools and the Gumshoe risk check for ${ticker(r.symbol)} on Solana.`;
  return {
    title,
    description,
    openGraph: { title, description, url: reportUrl(r.address), images: [{ url: `/api/card?address=${r.address}`, width: 1200, height: 675 }] },
    twitter: { card: "summary_large_image", images: [`/api/card?address=${r.address}`] },
  };
}

export default async function ReportPage({ params, searchParams }: Params & { searchParams: Promise<{ s?: string | string[] }> }) {
  const { address } = await params;
  const { s } = await searchParams;
  const r = await getReport(address);
  if (r === "not_found") {
    if (!isSolanaAddress(address)) notFound();
    return (
      <>
        <Header />
        <main className="container page">
          <section className="panel gate" aria-labelledby="nf-title">
            <h1 id="nf-title" className="display">
              Not a token we know
            </h1>
            <p className="muted">
              We could not find market data for <span className="mono">{shortAddress(address)}</span>. If it is a brand new token, it may not be listed yet.
              If you pasted a wallet address, you can scan the wallet instead.
            </p>
            <div className="actions">
              <Link className="btn btn-primary" href={`/wallet/${address}`}>
                Scan as a wallet
              </Link>
              <Link className="btn" href="/">
                Back to search
              </Link>
            </div>
          </section>
        </main>
        <Footer />
      </>
    );
  }
  const viewerWallet = await currentWallet();
  const paid = await isPaid(viewerWallet);
  let checked = false;
  if (typeof r !== "string") {
    try {
      // Signed in: the wallet's checks. No wallet: the free checks counted against the hashed IP.
      checked = await hasChecked(viewerId({ wallet: viewerWallet, ip: await visitorId() }), r.address);
    } catch (err) {
      // If the counter store is down, do not lock people out of a safety check.
      console.error("check lookup failed", err instanceof Error ? err.message : err);
      checked = true;
    }
  }
  // Opened from a shared link: show the check the sharer already ran, without a wallet.
  const shared = !checked && typeof r !== "string" && isShareCode(r.address, typeof s === "string" ? s : undefined);
  const code = typeof r !== "string" && (checked || shared) ? shareCode(r.address) : null;
  const shareUrl = typeof r !== "string" ? (code ? `${reportUrl(r.address)}?s=${code}` : reportUrl(r.address)) : "";
  // Wallet-level funding detail is a paid feature: it is only read (and sent) for the paid plan.
  const funding = paid && checked && typeof r !== "string" ? await getCachedFunding(r.address).catch(() => null) : null;

  return (
    <>
      <Header />
      {typeof r !== "string" ? <LiveRefresh seconds={30} /> : null}
      <main className="container page">
        {r === "no_key" || r === "error" ? (
          <div className="notice warn" role="alert">
            {r === "no_key"
              ? "The data connection is not set up yet."
              : "We could not load data for this token right now. Please try again in a minute."}
          </div>
        ) : (
          <Report r={r} paid={paid} checked={checked || shared} shared={shared} shareUrl={shareUrl} funding={funding} />
        )}
      </main>
      <Footer />
    </>
  );
}

function toneOf(r: TokenReport, factor: string): ReasonTone {
  return r.risk.reasons.find((x) => x.factor === factor)?.tone ?? "unknown";
}

function SignalHead({ title, tone }: { title: string; tone: ReasonTone }) {
  return (
    <div className="panel-title">
      <span className={`dot ${tone}`} aria-hidden="true" style={{ marginTop: 0 }} />
      <h2 className="label">{title}</h2>
    </div>
  );
}

function Report({
  r,
  paid,
  checked,
  shared,
  shareUrl,
  funding,
}: {
  r: TokenReport;
  paid: boolean;
  checked: boolean;
  shared: boolean;
  shareUrl: string;
  funding: FundingAnalysis | null;
}) {
  const level = r.risk.level;
  const shareText = `I checked ${ticker(r.symbol)} on Gumshoe: ${r.risk.score}/100 ${LEVEL_LABEL[level]}. ${r.risk.reasons[0]?.text ?? ""}`;
  const topPool = r.pools[0];
  const chartPoolDex = r.pools.find((p) => p.address === r.chartPool)?.dex ?? topPool?.dex ?? null;
  const impactBase = topPool?.liquidityUsd ?? r.liquidityUsd;
  const impact = impactBase ? estimateSellImpactPct(impactBase) : null;
  const trades = r.buys24h !== null && r.sells24h !== null ? r.buys24h + r.sells24h : null;
  const sellShare = trades ? ((r.sells24h ?? 0) / trades) * 100 : null;
  const top3 = r.topHolders.slice(0, 3);
  const top3Pct = top3.reduce((s, h) => s + h.pct, 0);
  const holderColors = ["#FF8A3D", "#FFB347", "#FFC531"];

  return (
    <div className="stack">
      {/* Verdict + chart */}
      <div className="layout-report">
        <section className={`panel verdict ${checked ? level : "locked"} rise`} aria-labelledby="score-title">
          <div className="token-row">
            {r.imageUrl ? <img className="token-img" src={r.imageUrl} alt="" width={44} height={44} /> : <span className="token-img" aria-hidden="true" />}
            <div style={{ minWidth: 0 }}>
              <h1 id="score-title" className="token-symbol">
                ${r.symbol}
              </h1>
              <div className="token-meta">
                <span>{r.name}</span>
                <CopyPill value={r.address} label={shortAddress(r.address)} />
                {r.verified ? <span className="pill">Verified info</span> : null}
              </div>
            </div>
          </div>

          {checked ? (
            <>
              <div className="gauge-row">
                <Gauge score={r.risk.score} level={level} />
                <div>
                  <span className="level-badge">{LEVEL_LABEL[level]}</span>
                  <p className="summary">{r.risk.summary}</p>
                </div>
              </div>

              <div>
                <p className="label" style={{ marginBottom: 10 }}>
                  Why
                </p>
                <ul className="reasons">
                  {r.risk.reasons.slice(0, 6).map((reason) => (
                    <li key={reason.factor} className="reason">
                      <span className={`dot ${reason.tone}`} aria-hidden="true" />
                      <span>
                        <span className="sr-only">{reason.tone === "good" ? "Good: " : reason.tone === "unknown" ? "Unknown: " : "Warning: "}</span>
                        {reason.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <ShareActions shareText={shareText} pageUrl={shareUrl} />
              {shared ? (
                <p className="muted small" style={{ margin: 0 }}>
                  Someone shared this check with you. <Link href="/">Check another token</Link>
                </p>
              ) : null}
              <div className="muted tiny">Not financial advice. Checked {timeAgo(r.checkedAt)}.</div>
            </>
          ) : (
            <CheckGate address={r.address} />
          )}
        </section>

        <section className="panel rise rise-2" style={{ display: "flex", flexDirection: "column" }} aria-label="Price chart">
          {r.chartPool ? <PriceChart source={{ pool: r.chartPool }} note={chartPoolDex ? `${chartPoolDex} pool` : undefined} /> : <p className="muted">No trading pool, so there is no chart.</p>}
        </section>
      </div>

      {/* Technical analysis (paid plan) */}
      {r.chartPool ? (
        paid ? (
          <Suspense fallback={<Skeleton rows={4} />}>
            <AnalysisSection pool={r.chartPool} />
          </Suspense>
        ) : (
          <TokenAnalysisLocked />
        )
      ) : null}

      {/* Key numbers */}
      <section className="stats rise rise-2" aria-label="Key numbers">
        <Stat label="Price" value={<LivePrice pool={r.chartPool} initial={r.priceUsd} />} sub={<span className={changeClass(r.priceChange.h24)}>{fmtPct(r.priceChange.h24)} 24h</span>} />
        <Stat label="1h / 6h" value={<span className={changeClass(r.priceChange.h1)}>{fmtPct(r.priceChange.h1)}</span>} sub={<span className={changeClass(r.priceChange.h6)}>{fmtPct(r.priceChange.h6)} 6h</span>} />
        <Stat label={r.marketCapUsd !== null ? "Market cap" : "FDV"} value={fmtUsd(r.marketCapUsd ?? r.fdvUsd)} sub={r.marketCapUsd !== null && r.fdvUsd !== null ? `FDV ${fmtUsd(r.fdvUsd)}` : " "} />
        <Stat label="Liquidity" value={fmtUsd(r.liquidityUsd)} sub={`${r.pools.length} pool${r.pools.length === 1 ? "" : "s"}`} />
        <Stat label="Volume 24h" value={fmtUsd(r.volume24hUsd)} sub={trades !== null ? `${fmtCount(trades)} trades` : " "} />
        <Stat label="Holders" value={fmtCount(r.holderCount)} sub={`First pool ${timeAgo(r.firstPoolCreatedAt)}`} />
      </section>

      {/* Signals (part of the risk check) */}
      {checked ? (
        <div className="grid-4">
          <section className="panel signal rise rise-3" aria-label="Who holds it">
            <SignalHead title="Who holds it" tone={toneOf(r, "holders")} />
            {r.top10HolderPct !== null ? (
              <>
                <p className="signal-big">
                  {top3.length === 3 ? (
                    <>
                      <b className={top3Pct >= 50 ? "bad" : top3Pct >= 25 ? "warn" : "good"}>3 wallets own {fmtPct(top3Pct, false)}</b> of all tokens.
                    </>
                  ) : (
                    <>
                      The 10 largest wallets own <b>{fmtPct(r.top10HolderPct, false)}</b>.
                    </>
                  )}
                </p>
                <div className="meter" role="img" aria-label={`Top 10 wallets ${fmtPct(r.top10HolderPct, false)}`}>
                  {top3.map((h, i) => (
                    <div key={h.address} style={{ width: `${Math.min(100, h.pct)}%`, background: holderColors[i] }} />
                  ))}
                  <div style={{ width: `${Math.max(0, Math.min(100, r.top10HolderPct) - top3Pct)}%`, background: "rgba(255,197,49,0.35)" }} />
                </div>
                <ul className="list">
                  {r.topHolders.slice(0, 5).map((h) => (
                    <li key={h.address}>
                      <div className="item" style={{ padding: "8px 0", minHeight: 0 }}>
                        <span className="item-main small">{h.label ?? shortAddress(h.address)}</span>
                        <span className="num small">{fmtPct(h.pct, false)}</span>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="muted tiny">Top 10 own {fmtPct(r.top10HolderPct, false)}. Pool and burn wallets not counted.</div>
              </>
            ) : (
              <p className="signal-big muted">Holder data is not available for this token.</p>
            )}
          </section>

          <section className="panel signal rise rise-3" aria-label="Can you sell">
            <SignalHead title="Can you sell?" tone={toneOf(r, "liquidity")} />
            {r.liquidityUsd !== null ? (
              <>
                <p className="signal-big">
                  <b>{fmtUsd(r.liquidityUsd)}</b> in the pools.{" "}
                  {impact !== null ? (
                    <>
                      Selling ${SAMPLE_SELL_USD} moves the price about{" "}
                      <b className={impact >= 10 ? "bad" : impact >= 2 ? "warn" : "good"}>{fmtPct(impact, false)}</b>.
                    </>
                  ) : null}
                </p>
                <div className="meter" role="img" aria-label={`Estimated price move ${fmtPct(impact, false)}`}>
                  <div style={{ width: `${Math.min(100, (impact ?? 0) * 2)}%`, background: "linear-gradient(90deg, #FFC531, #FF8A3D)" }} />
                </div>
                <div className="muted tiny">Estimate for a simple pool. Real price moves can be bigger.</div>
              </>
            ) : (
              <p className="signal-big muted">No trading pool found.</p>
            )}
            {r.honeypot === true ? (
              <p className="signal-big">
                <b className="bad">Flagged as a honeypot.</b>
              </p>
            ) : null}
          </section>

          <section className="panel signal rise rise-4" aria-label="Creator powers">
            <SignalHead title="Creator powers" tone={toneOf(r, "mint") === "bad" || toneOf(r, "freeze") === "bad" ? "bad" : toneOf(r, "mint")} />
            <dl className="kv">
              <dt>Can print more</dt>
              <dd className={r.mintAuthority ? "yes" : r.mintAuthority === false ? "no" : "muted"}>{yesNo(r.mintAuthority)}</dd>
              <dt>Can freeze wallets</dt>
              <dd className={r.freezeAuthority ? "yes" : r.freezeAuthority === false ? "no" : "muted"}>{yesNo(r.freezeAuthority)}</dd>
              <dt>Honeypot</dt>
              <dd className={r.honeypot ? "yes" : r.honeypot === false ? "no" : "muted"}>{yesNo(r.honeypot)}</dd>
            </dl>
            <div className="muted tiny">From the token&apos;s onchain settings. &quot;Yes&quot; means the creator still has that power.</div>
          </section>

          <section className="panel signal rise rise-4" aria-label="Last 24 hours">
            <SignalHead title="Last 24 hours" tone={toneOf(r, "activity") !== "unknown" ? toneOf(r, "activity") : toneOf(r, "trading")} />
            {trades ? (
              <>
                <p className="signal-big">
                  <b className={sellShare !== null && sellShare > 55 ? "bad" : "good"}>{fmtPct(sellShare, false)} of trades were sells.</b> {fmtCount(trades)} trades, {fmtUsd(r.volume24hUsd)} volume.
                </p>
                <div className="meter" role="img" aria-label={`Sells ${fmtPct(sellShare, false)}`}>
                  <div style={{ width: `${sellShare ?? 0}%`, background: "var(--orange)" }} />
                  <div style={{ flex: 1, background: "var(--blue)" }} />
                </div>
                <div className="muted tiny">
                  Sells {fmtPct(sellShare, false)} · Buys {fmtPct(100 - (sellShare ?? 0), false)}
                  {r.uniqueBuyers24h ? ` · ${fmtCount(r.uniqueBuyers24h)} buyers, ${fmtCount(r.uniqueSellers24h)} sellers` : ""}
                </div>
              </>
            ) : (
              <p className="signal-big">
                <b className="bad">No trades in the last 24 hours.</b>
              </p>
            )}
          </section>
        </div>
      ) : null}

      {/* Who funded the largest wallets (detail is paid; the verdict is in the risk check above) */}
      {checked && r.funding ? paid ? <FundingSection a={funding} /> : <FundingSectionLocked /> : null}

      {/* About + Where to trade */}
      <div className="grid-2">
        <section className="panel rise" aria-labelledby="h-about">
          <div className="panel-head">
            <h2 id="h-about" className="h-card">
              About this token
            </h2>
          </div>
          <dl className="kv">
            <dt>Name</dt>
            <dd>{r.name}</dd>
            {r.websites.length ? (
              <>
                <dt>Website</dt>
                <dd>
                  {r.websites.map((w) => (
                    <a key={w} href={w} target="_blank" rel="noopener noreferrer nofollow ugc" style={{ display: "block" }}>
                      {w.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                    </a>
                  ))}
                </dd>
              </>
            ) : null}
            {r.twitter || r.telegram || r.discord ? (
              <>
                <dt>Socials</dt>
                <dd>
                  {[
                    r.twitter ? <a key="x" href={`https://x.com/${r.twitter}`} target="_blank" rel="noopener noreferrer nofollow ugc">X</a> : null,
                    r.telegram ? <a key="tg" href={`https://t.me/${r.telegram}`} target="_blank" rel="noopener noreferrer nofollow ugc">Telegram</a> : null,
                    r.discord ? <a key="dc" href={r.discord} target="_blank" rel="noopener noreferrer nofollow ugc">Discord</a> : null,
                  ]
                    .filter(Boolean)
                    .flatMap((el, i) => (i ? [" · ", el] : [el]))}
                </dd>
              </>
            ) : null}
            {r.launchpad ? (
              <>
                <dt>Launchpad</dt>
                <dd>{r.launchpad.completed ? "Graduated from bonding curve" : `Bonding curve ${fmtPct(r.launchpad.graduation_percentage ?? null, false)} filled`}</dd>
              </>
            ) : null}
            <dt>Contract</dt>
            <dd>
              <a href={SOLSCAN_TOKEN(r.address)} target="_blank" rel="noopener noreferrer">
                {shortAddress(r.address)}
              </a>
            </dd>
          </dl>
          {!r.verified && (r.websites.length || r.twitter) ? (
            <p className="muted tiny" style={{ marginBottom: 0 }}>
              Links come from the token&apos;s own listing and are not verified.
            </p>
          ) : null}
        </section>

        <section className="panel rise" aria-labelledby="h-trade">
          <div className="panel-head">
            <div className="panel-title">
              <h2 id="h-trade" className="h-card">
                Where to trade
              </h2>
            </div>
          </div>
          {r.pools.length ? (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Exchange</th>
                    <th className="r">Liquidity</th>
                    <th className="r hide-sm">Volume 24h</th>
                  </tr>
                </thead>
                <tbody>
                  {r.pools.slice(0, 5).map((p) => (
                    <tr key={p.address}>
                      <td>
                        <Link className="row-link" href={`/terminal/${p.address}`} style={{ display: "block" }}>
                          <div className="cell-title">{p.dex} ↗</div>
                          <div className="cell-sub">{p.name} · open in Terminal</div>
                        </Link>
                      </td>
                      <td className="r num">{fmtUsd(p.liquidityUsd)}</td>
                      <td className="r num hide-sm">{fmtUsd(p.volume24hUsd)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="muted">No pools found.</p>
          )}
          <div className="actions" style={{ marginTop: 14 }}>
            <a className="btn" href={JUPITER_SWAP(r.address)} target="_blank" rel="noopener noreferrer">
              Trade with Jupiter
            </a>
            <AskButton question={`Is ${ticker(r.symbol)} (${r.address}) risky?`} />
          </div>
          <p className="muted tiny" style={{ marginBottom: 0 }}>
            Gumshoe never makes trades for you.
          </p>
        </section>
      </div>

      {/* News: full width, at the bottom */}
      <NewsSection news={r.news} checked={r.newsChecked} />
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="stat">
      <div className="label">{label}</div>
      <div className="stat-value num">{value}</div>
      {sub ? <div className="stat-sub muted num">{sub}</div> : null}
    </div>
  );
}

function yesNo(v: boolean | null) {
  return v === null ? "Unknown" : v ? "Yes" : "No";
}

async function AnalysisSection({ pool }: { pool: string }) {
  const a = await analyzePool(pool).catch(() => null);
  if (!a) {
    return (
      <div className="notice warn" role="alert">
        Technical analysis could not load right now. Please try again in a minute.
      </div>
    );
  }
  return <TokenAnalysis a={a} />;
}

