import type { Metadata } from "next";
import { Suspense } from "react";
import { AnalysisDisclaimer, AnalysisTabs, Skeleton, UpgradeBanner } from "@/components/analysis/AnalysisChrome";
import { ScannerTable } from "@/components/analysis/ScannerTable";
import { Footer, Header } from "@/components/Chrome";
import { LiveRefresh } from "@/components/LiveRefresh";
import { currentWallet } from "@/lib/auth/session";
import { MissingApiKeyError } from "@/lib/coingecko/http";
import { isPaid } from "@/lib/meter";
import { SCANNER_SIZE, scannerRows } from "@/lib/ta/server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Trend Scanner", description: "The most traded Solana tokens scored on 5 timeframes with RSI, MACD, ADX, Supertrend, Bollinger and EMAs." };

const FREE_ROWS = 5;

export default async function AnalysisPage() {
  const paid = await isPaid(await currentWallet());
  return (
    <>
      <Header active="analysis" />
      <LiveRefresh seconds={120} />
      <main className="container page stack">
        <div className="analysis-head">
          <div className="stack" style={{ gap: 8 }}>
            <p className="label">Analysis</p>
            <h1 className="display" style={{ margin: 0, fontSize: "clamp(28px, 4.5vw, 44px)" }}>
              Trend <span className="grad">Scanner</span>
            </h1>
            <p className="muted" style={{ margin: 0, maxWidth: 680 }}>
              The {SCANNER_SIZE} most traded Solana tokens, each scored on 15m, 1H, 4H, 1D and 1W. One number per timeframe combines trend (EMA 20/50,
              Supertrend), momentum (MACD, RSI), position in the Bollinger bands and trend strength (ADX). Open a token for the full breakdown.
            </p>
          </div>
          <AnalysisTabs active="scanner" />
        </div>
        {!paid ? <UpgradeBanner what={`You see the top ${FREE_ROWS} tokens. The paid plan shows all ${SCANNER_SIZE}, with sorting and search, plus the full analysis on every token page.`} /> : null}
        <Suspense fallback={<Skeleton rows={10} />}>
          <ScannerData paid={paid} />
        </Suspense>
        <Legend />
        <AnalysisDisclaimer />
      </main>
      <Footer />
    </>
  );
}

async function ScannerData({ paid }: { paid: boolean }) {
  let data: Awaited<ReturnType<typeof scannerRows>> | null = null;
  let problem = "";
  try {
    data = await scannerRows(paid ? SCANNER_SIZE : FREE_ROWS);
  } catch (err) {
    problem = err instanceof MissingApiKeyError ? "The data connection is not set up yet." : "The scanner could not load right now. Please try again in a minute.";
  }
  if (!data) {
    return (
      <div className="notice warn" role="alert">
        {problem}
      </div>
    );
  }
  return (
    <div className="stack" style={{ gap: 8 }}>
      <p className="live-chip">
        <span className="wallet-dot" aria-hidden /> Live · updated {new Date(data.computedAt).toUTCString().slice(17, 22)} UTC
      </p>
      <ScannerTable rows={data.rows} locked={paid ? 0 : Math.max(0, data.total - data.rows.length)} />
    </div>
  );
}

function Legend() {
  return (
    <section className="panel legend" aria-label="How to read the scores">
      <div>
        <b className="up">+60 to +100</b> strong uptrend, indicators agree
      </div>
      <div>
        <b className="up">+20 to +59</b> leaning up
      </div>
      <div>
        <b>−19 to +19</b> no clear direction
      </div>
      <div>
        <b className="down">−20 to −59</b> leaning down
      </div>
      <div>
        <b className="down">−60 to −100</b> strong downtrend
      </div>
    </section>
  );
}
