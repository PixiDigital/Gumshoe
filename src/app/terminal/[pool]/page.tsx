import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/analysis/AnalysisChrome";
import { TokenAnalysis, TokenAnalysisLocked } from "@/components/analysis/TokenAnalysis";
import { Footer, Header } from "@/components/Chrome";
import { LiveRefresh } from "@/components/LiveRefresh";
import { CopyPill } from "@/components/CopyPill";
import { PriceChart } from "@/components/PriceChart";
import { PairStats } from "@/components/terminal/PairStats";
import { TradesFeed } from "@/components/terminal/TradesFeed";
import { CheckGate } from "@/components/wallet/CheckGate";
import { LivePrice } from "@/components/LivePrice";
import { age, compact, fmtPrice, Pct, TokenIcon } from "@/components/terminal/bits";
import { currentWallet, visitorId } from "@/lib/auth/session";
import { hasChecked, isPaid, viewerId } from "@/lib/meter";
import { JUPITER_SWAP } from "@/lib/site";
import { isSolanaAddress, shortAddress } from "@/lib/solana/address";
import { analyzePool } from "@/lib/ta/server";
import { getPair, loadTrades } from "@/lib/terminal";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ pool: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { pool } = await params;
  const p = isSolanaAddress(pool) ? await getPair(pool).catch(() => null) : null;
  return { title: p ? `${p.name} · ${fmtPrice(p.priceUsd)}` : "Pair" };
}

export default async function PairPage({ params }: Params) {
  const { pool } = await params;
  if (!isSolanaAddress(pool)) notFound();
  const [p, feed, wallet] = await Promise.all([getPair(pool).catch(() => null), loadTrades(pool), currentWallet()]);
  if (!p) notFound();
  const [paid, checked] = await Promise.all([
    isPaid(wallet),
    p.base ? hasChecked(viewerId({ wallet, ip: await visitorId() }), p.base.address).catch(() => false) : Promise.resolve(false),
  ]);
  const sym = p.base?.symbol ?? p.name.split("/")[0]?.trim() ?? "?";
  const quote = p.quote?.symbol ?? p.name.split("/")[1]?.trim() ?? "?";

  return (
    <>
      <Header active="terminal" />
      <LiveRefresh seconds={30} />
      <main className="container page stack">
        <Link className="muted tiny back-link" href="/terminal">
          ← All pairs
        </Link>

        <section className="pair-head">
          <div className="pair-id">
            <TokenIcon src={p.base?.image} symbol={sym} size={44} />
            <div>
              <h1 className="display pair-title">
                {sym}
                <span className="muted">/{quote}</span>
              </h1>
              <p className="muted tiny" style={{ margin: 0 }}>
                {p.base?.name ?? p.name} · {p.dex ?? "DEX"} · pool {age(p.createdAt)} old
              </p>
            </div>
          </div>
          <div className="pair-price">
            <b>
              <LivePrice pool={p.pool} initial={p.priceUsd} />
            </b>
            <Pct v={p.change.h24} bold />
          </div>
        </section>

        <div className="pair-strip">
          <div>
            <span className="label">Liquidity</span>
            <b>{compact(p.liquidityUsd)}</b>
          </div>
          <div>
            <span className="label">FDV</span>
            <b>{compact(p.fdvUsd)}</b>
          </div>
          <div>
            <span className="label">Market cap</span>
            <b>{compact(p.marketCapUsd)}</b>
          </div>
          <div>
            <span className="label">Volume 24h</span>
            <b>{compact(p.volume24h)}</b>
          </div>
          <div>
            <span className="label">Trades 24h</span>
            <b>{p.txns24h.toLocaleString("en-US")}</b>
          </div>
        </div>

        <div className="pair-layout">
          <section className="panel pl-chart" style={{ display: "flex", flexDirection: "column" }} aria-label="Price chart">
            <PriceChart source={{ pool: p.pool }} note={p.dex ?? undefined} />
          </section>
          <div className="pl-trades">
            <TradesFeed pool={p.pool} symbol={sym} initial={feed.trades} serverNow={feed.at} />
          </div>

          <aside className="stack pl-side" style={{ gap: 16 }}>
            <PairStats p={p} />
            <section className="panel stack pair-actions" style={{ gap: 10 }} aria-label="Actions">
              {p.base ? (
                <CheckGate address={p.base.address} variant="button" checked={checked} />
              ) : null}
              {p.base ? (
                <a className="btn" href={JUPITER_SWAP(p.base.address)} target="_blank" rel="noopener noreferrer">
                  Trade on Jupiter ↗
                </a>
              ) : null}
              <p className="muted tiny" style={{ margin: 0 }}>
                Gumshoe never trades for you. Trading happens on Jupiter, in your own wallet.
              </p>
            </section>
            <section className="panel stack" style={{ gap: 10 }} aria-label="Addresses">
              <span className="label">Addresses</span>
              <div className="addr-row">
                <span className="muted tiny">Pair</span>
                <CopyPill value={p.pool} label={shortAddress(p.pool)} />
              </div>
              {p.base ? (
                <div className="addr-row">
                  <span className="muted tiny">{sym}</span>
                  <CopyPill value={p.base.address} label={shortAddress(p.base.address)} />
                </div>
              ) : null}
              {p.quote ? (
                <div className="addr-row">
                  <span className="muted tiny">{quote}</span>
                  <CopyPill value={p.quote.address} label={shortAddress(p.quote.address)} />
                </div>
              ) : null}
              <a className="tiny" href={`https://solscan.io/account/${p.pool}`} target="_blank" rel="noopener noreferrer">
                View pool on Solscan ↗
              </a>
            </section>
          </aside>
        </div>

        {paid ? (
          <Suspense fallback={<Skeleton rows={4} />}>
            <Analysis pool={p.pool} />
          </Suspense>
        ) : (
          <TokenAnalysisLocked />
        )}

        <p className="muted tiny" style={{ margin: 0 }}>
          Not financial advice.
        </p>
      </main>
      <Footer />
    </>
  );
}

async function Analysis({ pool }: { pool: string }) {
  const a = await analyzePool(pool).catch(() => null);
  if (!a) {
    return (
      <div className="notice warn" role="alert">
        Technical analysis could not load right now.
      </div>
    );
  }
  return <TokenAnalysis a={a} />;
}
