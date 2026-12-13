"use client";

import Link from "next/link";
import { CopyPill } from "@/components/CopyPill";
import type { ScanResult, Suspect } from "@/lib/trace/engine";

/** Project scan: the suspect wallets of a program, token or vault, and their suspicious transactions. */

const SOLSCAN_ACCOUNT = (a: string) => `https://solscan.io/account/${a}`;
const SOLSCAN_TX = (s: string) => `https://solscan.io/tx/${s}`;
const short = (a: string) => (a.length > 10 ? `${a.slice(0, 4)}…${a.slice(-4)}` : a);

function usd(n: number): string {
  if (!n) return "$0";
  const sign = n < 0 ? "−" : "";
  const abs = Math.abs(n);
  if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(2)}M`;
  if (abs >= 1e4) return `${sign}$${Math.round(abs / 1e3).toLocaleString("en-US")}K`;
  return `${sign}$${abs.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}
function when(t: number | null): string {
  if (t === null) return "–";
  return new Date(t * 1000).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "UTC" }) + " UTC";
}

function level(score: number): { text: string; cls: string } {
  if (score >= 10) return { text: "Very suspicious", cls: "st-exchange" };
  if (score >= 6) return { text: "Suspicious", cls: "st-bridge" };
  return { text: "Worth a look", cls: "st-busy" };
}

const KIND_TEXT: Record<ScanResult["kind"], string> = { program: "Program", token: "Token", account: "Account" };

function SuspectRow({ s, rank }: { s: Suspect; rank: number }) {
  const lv = level(s.score);
  return (
    <tr className={rank === 1 ? "scan-top" : undefined}>
      <td className="nowrap">#{rank}</td>
      <td>
        <span className="trace-addr">
          {s.label ? <span className={`trace-tag tag-${s.label.kind}`}>{s.label.name}</span> : null}
          <CopyPill value={s.address} label={short(s.address)} />
          <a href={SOLSCAN_ACCOUNT(s.address)} target="_blank" rel="noopener noreferrer" className="tiny">
            Solscan ↗
          </a>
        </span>
      </td>
      <td>
        <span className={`trace-status ${lv.cls}`}>{lv.text}</span>
      </td>
      <td>
        <div className="scan-reasons">
          {s.reasons.map((r) => (
            <span key={r} className="scan-reason">
              {r}
            </span>
          ))}
        </div>
      </td>
      <td className="nowrap">
        {s.txs} tx{s.failed ? <span className="muted"> ({s.failed} failed)</span> : null}
      </td>
      <td className="nowrap">{usd(s.gainUsd)}</td>
      <td className="nowrap tiny">
        {when(s.firstTime)}
        {s.fundedBy ? (
          <div className="muted">
            funded by{" "}
            <Link href={`/trace?q=${s.fundedBy}`} prefetch={false}>
              {short(s.fundedBy)}
            </Link>
            {s.ageDays !== null ? `, ${s.ageDays < 1 ? "same day" : `${Math.round(s.ageDays)} days before`}` : ""}
          </div>
        ) : null}
      </td>
      <td className="r">
        <Link className={`btn btn-sm${rank === 1 ? " btn-primary" : ""}`} href={`/trace?q=${s.address}&mode=wallet`} prefetch={false}>
          Trace this wallet →
        </Link>
      </td>
    </tr>
  );
}

export function ScanView({ scan, onOlder, left }: { scan: ScanResult; onOlder: (before: string) => void; left: string | null }) {
  const top = scan.suspects[0];
  return (
    <div className="stack trace-result">
      <section className="panel stack" style={{ gap: 10 }}>
        <div className="actions" style={{ alignItems: "center" }}>
          <span className="label">Project scan · {KIND_TEXT[scan.kind]}</span>
          {scan.label ? <span className={`trace-tag tag-${scan.label.kind}`}>{scan.label.name}</span> : null}
          <CopyPill value={scan.target} label={short(scan.target)} />
          <a className="pill" href={SOLSCAN_ACCOUNT(scan.target)} target="_blank" rel="noopener noreferrer">
            Solscan ↗
          </a>
        </div>
        <p className="muted tiny" style={{ margin: 0 }}>
          Read {scan.read} of {scan.listed} transactions from {when(scan.fromTime)} to {when(scan.toTime)}: {scan.counts.signers} wallets signed them, {scan.counts.flashLoans} used a flash loan,{" "}
          in {scan.counts.bigOutflows} the other accounts lost more than $50,000 net. Checked {new Date(scan.checkedAt).toLocaleString("en-GB")}.{left ? ` ${left}` : ""}
        </p>
        {scan.partial ? <p className="notice tiny">Part of this scan was cut short by the time limit. Scan again to read the rest.</p> : null}
        {scan.oldestSignature ? (
          <div className="actions">
            <button type="button" className="btn btn-sm" onClick={() => onOlder(scan.oldestSignature!)}>
              Scan older transactions
            </button>
          </div>
        ) : null}
      </section>

      {top ? (
        <section className="panel scan-headline" aria-labelledby="top-title">
          <h2 id="top-title" className="label">
            Most suspicious wallet in this scan
          </h2>
          <div className="actions" style={{ alignItems: "center" }}>
            <CopyPill value={top.address} label={top.address} />
            <Link className="btn btn-primary" href={`/trace?q=${top.address}&mode=wallet`} prefetch={false}>
              Follow its money →
            </Link>
          </div>
          <p className="muted" style={{ margin: 0 }}>
            {top.reasons.join(" · ")}. {top.txs} transaction{top.txs === 1 ? "" : "s"} here, first at {when(top.firstTime)}.
          </p>
        </section>
      ) : (
        <p className="notice">Nothing suspicious in these transactions. If the attack was earlier, pick the date and time it happened, or scan older transactions.</p>
      )}

      {scan.suspects.length ? (
        <section className="panel" aria-labelledby="suspects-title">
          <h2 id="suspects-title" className="label">
            Suspect wallets ({scan.suspects.length})
          </h2>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Wallet</th>
                  <th>Level</th>
                  <th>Why</th>
                  <th>Here</th>
                  <th>Gained</th>
                  <th>First seen</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {scan.suspects.map((s, i) => (
                  <SuspectRow key={s.address} s={s} rank={i + 1} />
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {scan.txs.length ? (
        <section className="panel" aria-labelledby="stx-title">
          <h2 id="stx-title" className="label">
            Suspicious transactions ({scan.txs.length})
          </h2>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Time (UTC)</th>
                  <th>Signer</th>
                  <th>Why</th>
                  <th>Signer gained</th>
                  <th className="r">Links</th>
                </tr>
              </thead>
              <tbody>
                {scan.txs.map((t) => (
                  <tr key={t.signature}>
                    <td className="nowrap">{when(t.time)}</td>
                    <td>
                      {t.signer ? (
                        <Link href={`/trace?q=${t.signer}&mode=wallet`} prefetch={false} className="mono">
                          {short(t.signer)}
                        </Link>
                      ) : (
                        "–"
                      )}
                    </td>
                    <td>
                      <div className="scan-reasons">
                        {t.reasons.map((r) => (
                          <span key={r} className="scan-reason">
                            {r}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="nowrap">{usd(t.gainUsd)}</td>
                    <td className="r nowrap">
                      <Link href={`/trace?q=${t.signature}`} prefetch={false}>
                        what it did
                      </Link>{" "}
                      ·{" "}
                      <a href={SOLSCAN_TX(t.signature)} target="_blank" rel="noopener noreferrer">
                        Solscan ↗
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <p className="muted tiny">
        How the ranking works: points for a flash loan, a net loss for the other accounts in the transaction (a fair swap is about even), new tokens minted, a big gain for the signer, three or more failed attempts, and a
        wallet that got its first SOL less than a week before. Busy trading bots can score too. This is a list to start from, not proof that anyone did anything.
      </p>
    </div>
  );
}
