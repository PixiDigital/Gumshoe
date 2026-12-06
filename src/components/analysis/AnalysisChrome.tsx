import Link from "next/link";

export function AnalysisTabs({ active }: { active: "scanner" | "pumps" }) {
  return (
    <nav className="tabs" aria-label="Analysis tools">
      <Link href="/analysis" className={`tab${active === "scanner" ? " active" : ""}`} aria-current={active === "scanner" ? "page" : undefined}>
        Trend Scanner
      </Link>
      <Link href="/analysis/pumps" className={`tab${active === "pumps" ? " active" : ""}`} aria-current={active === "pumps" ? "page" : undefined}>
        Pump &amp; Dump
      </Link>
    </nav>
  );
}

export function UpgradeBanner({ what }: { what: string }) {
  return (
    <div className="upgrade-banner">
      <div>
        <p className="label" style={{ margin: 0 }}>
          Paid plan
        </p>
        <p style={{ margin: "4px 0 0" }}>{what}</p>
      </div>
      <Link className="btn btn-primary" href="/pricing">
        Unlock with a check pack
      </Link>
    </div>
  );
}

export function AnalysisDisclaimer() {
  return (
    <p className="muted tiny" style={{ margin: 0 }}>
      Technical analysis from price data, updated every 10 minutes. It describes what the chart is doing, it does not predict it. Not financial
      advice.
    </p>
  );
}

export function Skeleton({ rows = 8 }: { rows?: number }) {
  return (
    <div className="panel" aria-busy="true" aria-label="Loading analysis">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton-row" />
      ))}
      <p className="muted tiny" style={{ margin: "10px 0 0" }}>
        Reading charts on 5 timeframes…
      </p>
    </div>
  );
}
