import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "@/components/Chrome";
import { IconSearch } from "@/components/Icons";
import { TraceView } from "@/components/trace/TraceView";
import { TRACE_PER_DAY } from "@/lib/meter";
import { isSolanaAddress, shortAddress } from "@/lib/solana/address";
import { INCIDENTS } from "@/lib/trace/incidents";
import { LABEL_COUNT } from "@/lib/trace/labels";
import { looksLikeSignature } from "@/lib/trace/parse";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ q?: string; mode?: string; at?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { q } = await searchParams;
  const value = (q ?? "").trim();
  const description = "Find the wallet behind a hack and follow the money: suspicious transactions of a project, every transfer, swap and bridge, across to Ethereum, live. Free.";
  if (value) return { title: `Trace ${shortAddress(value)}`, description, robots: { index: false } };
  return { title: "Track & trace", description };
}

/** "2026-12-11T22:16" (UTC, from the form) to Unix seconds. */
function parseAt(v: string | undefined): number | null {
  if (!v || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) return null;
  const t = Date.parse(`${v}:00Z`);
  return Number.isFinite(t) ? Math.floor(t / 1000) : null;
}

function atValue(t: number): string {
  return new Date(t * 1000).toISOString().slice(0, 16);
}

export default async function TracePage({ searchParams }: Props) {
  const { q, mode: modeParam, at: atParam } = await searchParams;
  const value = (q ?? "").trim().slice(0, 100);
  const valid = isSolanaAddress(value) || looksLikeSignature(value);
  const mode = modeParam === "scan" || modeParam === "wallet" ? modeParam : null;
  const at = parseAt(atParam);

  return (
    <>
      <Header active="trace" />
      <main className="container page stack" style={{ maxWidth: 1100 }}>
        <div className="stack" style={{ gap: 10 }}>
          <p className="label">Track &amp; trace · free</p>
          <h1 className="display" style={{ margin: 0, fontSize: "clamp(30px, 5vw, 48px)" }}>
            Follow the <span className="grad">money.</span>
          </h1>
          <p className="muted" style={{ maxWidth: 760 }}>
            Paste a <strong>project</strong> (its program or token address) to see its suspicious transactions and the wallets behind them. Paste a{" "}
            <strong>wallet</strong> or a <strong>transaction</strong> to follow the money: every transfer, swap and bridge, across to Ethereum, and where it is now.
            Live tracking shows the next move as it happens. Free, no wallet needed.
          </p>
        </div>
        <form className="stack" action="/trace" method="get" role="search" style={{ gap: 8 }}>
          <div className="search search-lg">
            <label htmlFor="q" className="sr-only">
              Project, wallet or transaction
            </label>
            <div className="search-field">
              <IconSearch size={20} />
              <input id="q" name="q" defaultValue={value} placeholder="Project, wallet or transaction" autoComplete="off" spellCheck={false} maxLength={100} required />
            </div>
            <button type="submit" className="btn btn-primary">
              Trace
            </button>
          </div>
          <div className="actions muted tiny" style={{ alignItems: "center" }}>
            <label htmlFor="at">For a project: when did it happen? (UTC, optional)</label>
            <input id="at" name="at" type="datetime-local" defaultValue={at ? atValue(at) : ""} className="input-sm" />
            <label className="actions" style={{ alignItems: "center", gap: 4 }}>
              <input type="checkbox" name="mode" value="scan" defaultChecked={mode === "scan"} /> scan a wallet as a project (vault or treasury)
            </label>
          </div>
        </form>

        {value && !valid ? (
          <p className="notice warn" role="alert">
            That is not a Solana wallet address or a transaction signature.
          </p>
        ) : null}

        {valid ? (
          <TraceView key={`${value}:${mode}:${at}`} target={value} mode={mode} at={at} />
        ) : (
          <div className="stack">
            <div className="trace-intro">
              <div className="panel">
                <p className="label">1 · Who did it</p>
                <p className="muted">Paste the project that was hit and the time it happened. Gumshoe ranks the wallets behind its suspicious transactions: flash loans, money taken out, new tokens minted, fresh wallets.</p>
              </div>
              <div className="panel">
                <p className="label">2 · Where it went</p>
                <p className="muted">Every transfer, swap and bridge, followed wallet by wallet and across bridges to Ethereum, drawn as a map, with a link to the explorer for each wallet and transaction.</p>
              </div>
              <div className="panel">
                <p className="label">3 · Who can stop it</p>
                <p className="muted">
                  Money that reaches an exchange can be frozen: the exchange knows who owns the deposit address. Download the evidence and send it to the protocol
                  or the police.
                </p>
              </div>
            </div>
            <section className="stack" aria-labelledby="cases-title" style={{ gap: 10 }}>
              <h2 id="cases-title" className="label">
                Known cases
              </h2>
              {INCIDENTS.map((c) => (
                <div key={c.id} className="panel stack" style={{ gap: 8 }}>
                  <div className="actions" style={{ alignItems: "baseline", justifyContent: "space-between" }}>
                    <strong>
                      {c.name} · {c.date}
                    </strong>
                    <span className="muted tiny">
                      Sources:{" "}
                      {c.sources.map((src, i) => (
                        <span key={src.name}>
                          {i ? ", " : ""}
                          {src.url ? (
                            <a href={src.url} target="_blank" rel="noopener noreferrer">
                              {src.name} ↗
                            </a>
                          ) : (
                            src.name
                          )}
                        </span>
                      ))}
                    </span>
                  </div>
                  <p className="muted" style={{ margin: 0 }}>
                    {c.summary}
                  </p>
                  <p className="tiny" style={{ margin: 0 }}>
                    Attacker wallet: <span className="mono">{c.attacker}</span>
                  </p>
                  <div className="actions">
                    <Link className="btn btn-primary btn-sm" href={`/trace?q=${c.attacker}&mode=wallet`} prefetch={false}>
                      Follow the attacker&apos;s money
                    </Link>
                    <Link className="btn btn-sm" href={`/trace?q=${c.protocol.program}&at=${atValue(c.at)}`} prefetch={false}>
                      Scan {c.protocol.name} at the time of the attack
                    </Link>
                    <Link className="btn btn-sm" href={`/trace?q=${c.exploitTx}`} prefetch={false}>
                      The exploit transaction
                    </Link>
                  </div>
                </div>
              ))}
            </section>
          </div>
        )}

        <p className="muted tiny">
          Public Solana data only. {TRACE_PER_DAY} new traces a day per visitor; opening a trace again the same day is free. Names such as &quot;Binance&quot; or
          &quot;Relay bridge&quot; come from a list of {LABEL_COUNT} checked addresses. A wallet is only a wallet: Gumshoe shows where money moved, not who a
          person is, and never says that someone is guilty. Not financial or legal advice.
        </p>
      </main>
      <Footer />
    </>
  );
}
