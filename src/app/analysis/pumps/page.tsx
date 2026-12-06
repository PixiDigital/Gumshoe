import type { Metadata } from "next";
import { Suspense } from "react";
import { AnalysisDisclaimer, AnalysisTabs, Skeleton, UpgradeBanner } from "@/components/analysis/AnalysisChrome";
import { MoversTable } from "@/components/analysis/MoversTable";
import { Footer, Header } from "@/components/Chrome";
import { LiveRefresh } from "@/components/LiveRefresh";
import { currentWallet } from "@/lib/auth/session";
import { isPaid } from "@/lib/meter";
import { getMovers, type Mover } from "@/lib/ta/movers";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Pump & Dump", description: "Solana tokens with unusual price moves in the last hour, with volume and buy/sell context." };

const FREE_ROWS = 3;
const PAID_ROWS = 20;

export default async function PumpsPage() {
  const paid = await isPaid(await currentWallet());
  return (
    <>
      <Header active="analysis" />
      <LiveRefresh seconds={60} />
      <main className="container page stack">
        <div className="analysis-head">
          <div className="stack" style={{ gap: 8 }}>
            <p className="label">Analysis</p>
            <h1 className="display" style={{ margin: 0, fontSize: "clamp(28px, 4.5vw, 44px)" }}>
              Pump <span className="grad">&amp; Dump</span>
            </h1>
            <p className="muted" style={{ margin: 0, maxWidth: 680 }}>
              Solana tokens with the biggest price moves in the last hour, refreshed every minute. Volume against its usual level and the buy/sell count
              show whether a move has real participation. Pools under $30K liquidity or $50K daily volume are left out.
            </p>
          </div>
          <AnalysisTabs active="pumps" />
        </div>
        {!paid ? <UpgradeBanner what={`You see the top ${FREE_ROWS} of each list. The paid plan shows ${PAID_ROWS} pumping and ${PAID_ROWS} dumping tokens.`} /> : null}
        <div className="notice warn">
          <strong>Fast moves are where most rugs happen.</strong> A token pumping on a new pool with few sellers is a classic trap. Check the token before you
          act.
        </div>
        <Suspense fallback={<Skeleton rows={8} />}>
          <Movers paid={paid} />
        </Suspense>
        <AnalysisDisclaimer />
      </main>
      <Footer />
    </>
  );
}

async function Movers({ paid }: { paid: boolean }) {
  const [up, down] = await Promise.all([getMovers("up", PAID_ROWS).catch(() => null), getMovers("down", PAID_ROWS).catch(() => null)]);
  return (
    <>
      <MoverSection title="Pumping" kind="pump" rows={up} paid={paid} />
      <MoverSection title="Dumping" kind="dump" rows={down} paid={paid} />
    </>
  );
}

function MoverSection({ title, kind, rows, paid }: { title: string; kind: "pump" | "dump"; rows: Mover[] | null; paid: boolean }) {
  const shown = rows ? (paid ? rows : rows.slice(0, FREE_ROWS)) : [];
  return (
    <section className="panel" aria-labelledby={`${kind}-title`}>
      <div className="panel-title">
        <h2 id={`${kind}-title`} className={`label ${kind === "pump" ? "up" : "down"}`}>
          {title} · last hour
        </h2>
      </div>
      {rows === null ? (
        <p className="muted">This list could not load right now.</p>
      ) : rows.length === 0 ? (
        <p className="muted">No big moves right now.</p>
      ) : (
        <MoversTable rows={shown} kind={kind} locked={paid ? 0 : Math.max(0, rows.length - shown.length)} />
      )}
    </section>
  );
}
