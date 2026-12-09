import Link from "next/link";
import type { FundingAnalysis } from "@/lib/funding";
import { fmtPct } from "@/lib/format";
import { isFresh, type FundingGroup, type TracedWallet } from "@/lib/solana/funding-parse";
import { shortAddress } from "@/lib/solana/address";
import { SOLSCAN_ACCOUNT, SOLSCAN_TX } from "@/lib/site";

const GROUP_COLORS = ["#FF8A3D", "#4C8DFF", "#B77CFF", "#3DDC84", "#FFC531"];
const LETTERS = "ABCDE";

function ago(unixS: number | null, nowS: number): string {
  if (unixS === null) return "–";
  const d = nowS - unixS;
  if (d < 3600) return `${Math.max(1, Math.round(d / 60))}m ago`;
  if (d < 86_400) return `${Math.round(d / 3600)}h ago`;
  if (d < 86_400 * 60) return `${Math.round(d / 86_400)}d ago`;
  if (d < 86_400 * 730) return `${Math.round(d / (86_400 * 30))}mo ago`;
  return `${Math.round(d / (86_400 * 365))}y ago`;
}

function sol(lamports: number | null): string {
  if (lamports === null) return "";
  const v = lamports / 1e9;
  return `${v >= 100 ? Math.round(v).toLocaleString("en-US") : v >= 1 ? v.toFixed(2) : v.toFixed(3)} SOL`;
}

function roleText(w: TracedWallet): string {
  return w.role === "holder" ? `Holder #${w.rank}` : `Buyer #${w.rank}`;
}

function ExtLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="mono">
      {children}
    </a>
  );
}

function GroupTag({ i, busy }: { i: number; busy: boolean }) {
  const color = GROUP_COLORS[i % GROUP_COLORS.length];
  return (
    <span className="pill" style={{ borderColor: color, color }} title={busy ? "Funded by a very busy wallet (an exchange or a bot)" : "Same funder"}>
      {LETTERS[i] ?? i + 1}
    </span>
  );
}

function FunderCell({ w }: { w: TracedWallet }) {
  const f = w.funding;
  if (!f) return <span className="muted">Not traced yet</span>;
  if (f.status === "old") return <span className="muted">Too active to trace</span>;
  if (f.status === "none" || !f.funder) return <span className="muted">No SOL transfer found</span>;
  return (
    <div>
      <ExtLink href={SOLSCAN_ACCOUNT(f.funder)}>{shortAddress(f.funder)}</ExtLink>
      {f.lamports !== null ? <div className="cell-sub">{sol(f.lamports)}</div> : null}
    </div>
  );
}

function GroupLine({ g, i, wallets }: { g: FundingGroup; i: number; wallets: TracedWallet[] }) {
  const labels = g.wallets
    .map((a) => wallets.find((w) => w.address === a))
    .filter((w): w is TracedWallet => !!w)
    .map(roleText);
  return (
    <li className="reason">
      <GroupTag i={i} busy={g.busy} />
      <span>
        <b>{g.wallets.length} wallets</b> got their first SOL from <ExtLink href={SOLSCAN_ACCOUNT(g.funder)}>{shortAddress(g.funder)}</ExtLink>
        {g.busy ? <span className="muted"> (a very busy wallet: an exchange or a bot)</span> : null}
        {labels.length ? <span className="muted">: {labels.join(", ")}</span> : null}
      </span>
    </li>
  );
}

/** Full wallet funding view. Rendered only for the paid plan. */
export function FundingSection({ a }: { a: FundingAnalysis | null }) {
  if (!a) {
    return (
      <section className="panel rise" aria-labelledby="h-funding">
        <div className="panel-head">
          <h2 id="h-funding" className="h-card">
            Who funded the wallets
          </h2>
        </div>
        <p className="muted" style={{ margin: 0 }}>
          We could not trace wallet funding for this token right now. Please try again in a few minutes.
        </p>
      </section>
    );
  }
  const nowS = Math.floor(Date.parse(a.checkedAt) / 1000);
  const groupOf = new Map<string, number>();
  a.groups.forEach((g, i) => g.wallets.forEach((w) => groupOf.has(w) || groupOf.set(w, i)));
  const s = a.summary;
  const holders = a.wallets.filter((w) => w.role === "holder").length;

  return (
    <section className="panel rise" aria-labelledby="h-funding">
      <div className="panel-head">
        <div className="panel-title">
          <h2 id="h-funding" className="h-card">
            Who funded the wallets
          </h2>
        </div>
        <span className="pill">Paid plan</span>
      </div>

      <p style={{ marginTop: 0 }}>
        We traced who sent the first SOL to the {holders} largest holders
        {s.earlyBuyers ? ` and the first ${s.earlyBuyers} buyers of this new pool` : ""}. Wallets with the same source may belong to one person.
      </p>

      {a.groups.length ? (
        <ul className="reasons" style={{ marginBottom: 14 }}>
          {a.groups.map((g, i) => (
            <GroupLine key={g.funder} g={g} i={i} wallets={a.wallets} />
          ))}
        </ul>
      ) : (
        <p className="muted">No two traced wallets share the same funder.</p>
      )}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Wallet</th>
              <th className="r">Holds</th>
              <th>First SOL from</th>
              <th className="hide-sm">When</th>
              <th className="r">Group</th>
            </tr>
          </thead>
          <tbody>
            {a.wallets.map((w) => {
              const gi = groupOf.get(w.address);
              const f = w.funding;
              return (
                <tr key={w.address}>
                  <td>
                    <ExtLink href={SOLSCAN_ACCOUNT(w.address)}>{shortAddress(w.address)}</ExtLink>
                    <div className="cell-sub">
                      {roleText(w)}
                      {isFresh(f, nowS) ? <span className="pill" style={{ marginLeft: 6, padding: "1px 7px" }}>New wallet</span> : null}
                    </div>
                  </td>
                  <td className="r num">{w.pct !== null ? fmtPct(w.pct, false) : "–"}</td>
                  <td>
                    <FunderCell w={w} />
                  </td>
                  <td className="hide-sm num">
                    {f?.signature ? <a href={SOLSCAN_TX(f.signature)} target="_blank" rel="noopener noreferrer">{ago(f.fundedAt, nowS)}</a> : ago(f?.firstSeen ?? null, nowS)}
                  </td>
                  <td className="r">{gi !== undefined ? <GroupTag i={gi} busy={a.groups[gi].busy} /> : <span className="muted">–</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {!s.complete ? (
        <p className="muted small" style={{ marginBottom: 0 }}>
          Some wallets are still being traced. This page refreshes on its own.
        </p>
      ) : null}
      <p className="muted tiny" style={{ marginBottom: 0 }}>
        &quot;First SOL from&quot; is the wallet that sent this wallet its first SOL. Exchanges and bots fund many wallets, so a shared source is a warning sign, not proof.
        &quot;Too active to trace&quot; means 2,000+ transactions. From public onchain data. Not financial advice.
      </p>
    </section>
  );
}

/** Teaser for visitors without the paid plan. Contains no real wallet data. */
export function FundingSectionLocked() {
  const rows = ["Holder #1", "Holder #2", "Holder #3", "Holder #4"];
  return (
    <section className="panel rise ta-locked" aria-labelledby="h-funding">
      <div className="panel-head">
        <h2 id="h-funding" className="h-card">
          Who funded the wallets
        </h2>
        <span className="pill">Paid plan</span>
      </div>
      <div className="table-wrap blur-text" aria-hidden="true">
        <table className="table">
          <tbody>
            {rows.map((r, i) => (
              <tr key={r}>
                <td>
                  <span className="mono">Abc1…xYz{i}</span>
                  <div className="cell-sub">{r}</div>
                </td>
                <td className="r num">0.0%</td>
                <td className="mono">Fund…er00</td>
                <td className="r">A</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="ta-lock" style={{ marginTop: 14 }}>
        <p style={{ margin: 0 }}>
          <b>Paid plan:</b> see who sent the first SOL to the largest holders and the first buyers, which wallets share a funder, and new wallets, with
          Solscan links.
        </p>
        <Link className="btn btn-primary" href="/pricing">
          Unlock with a check pack
        </Link>
      </div>
    </section>
  );
}
