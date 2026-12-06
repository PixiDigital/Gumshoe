import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "@/components/Chrome";
import { IconSearch } from "@/components/Icons";
import { LivePairsTable } from "@/components/terminal/LivePairsTable";
import { MissingApiKeyError } from "@/lib/coingecko/http";
import type { TrendingDuration } from "@/lib/coingecko/onchain";
import { DURATIONS, listPairs, MAX_PAGE, searchPairs, TERMINAL_TABS, type PairRow, type TerminalTab } from "@/lib/terminal";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Terminal", description: "Every Solana trading pair: trending, new, top volume, gainers and losers, with live prices." };

type Search = { tab?: string; d?: string; page?: string; q?: string };

function href(p: { tab: TerminalTab; d?: TrendingDuration; page?: number }) {
  const sp = new URLSearchParams();
  if (p.tab !== "trending") sp.set("tab", p.tab);
  if (p.tab === "trending" && p.d && p.d !== "1h") sp.set("d", p.d);
  if (p.page && p.page > 1) sp.set("page", String(p.page));
  const s = sp.toString();
  return `/terminal${s ? `?${s}` : ""}`;
}

export default async function TerminalPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const tab: TerminalTab = TERMINAL_TABS.some((t) => t.id === sp.tab) ? (sp.tab as TerminalTab) : "trending";
  const d: TrendingDuration = DURATIONS.includes(sp.d as TrendingDuration) ? (sp.d as TrendingDuration) : "1h";
  const page = Math.min(Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1), MAX_PAGE);
  const q = (sp.q ?? "").trim().slice(0, 64);

  let rows: PairRow[] | null = null;
  let problem = "";
  try {
    rows = q ? await searchPairs(q) : await listPairs(tab, page, d);
  } catch (err) {
    problem = err instanceof MissingApiKeyError ? "The data connection is not set up yet." : "Pairs could not load right now. Please try again in a minute.";
  }

  return (
    <>
      <Header active="terminal" />
      <main className="container page stack">
        <div className="term-head">
          <div className="stack" style={{ gap: 6 }}>
            <p className="label">Terminal</p>
            <h1 className="display" style={{ margin: 0, fontSize: "clamp(28px, 4.5vw, 42px)" }}>
              Every Solana <span className="grad">pair.</span>
            </h1>
          </div>
          <form className="search term-search" action="/terminal" method="get" role="search">
            <label htmlFor="tq" className="sr-only">
              Search Solana pairs
            </label>
            <div className="search-field">
              <IconSearch size={18} />
              <input id="tq" name="q" defaultValue={q} placeholder="Search any token, pair or address" autoComplete="off" spellCheck={false} maxLength={64} />
            </div>
            <button type="submit" className="btn btn-primary">
              Search
            </button>
          </form>
        </div>

        {q ? (
          <div className="term-bar">
            <p style={{ margin: 0 }}>
              Results for <b>&ldquo;{q}&rdquo;</b>
            </p>
            <Link className="btn btn-sm" href="/terminal">
              Clear search
            </Link>
          </div>
        ) : (
          <div className="term-bar">
            <nav className="tabs" aria-label="Pair lists">
              {TERMINAL_TABS.map((t) => (
                <Link key={t.id} href={href({ tab: t.id, d })} className="tab" aria-current={t.id === tab ? "page" : undefined}>
                  {t.label}
                </Link>
              ))}
            </nav>
            {tab === "trending" ? (
              <nav className="seg" aria-label="Trending window">
                {DURATIONS.map((x) => (
                  <Link key={x} href={href({ tab, d: x })} className="seg-btn" aria-current={x === d ? "page" : undefined}>
                    {x}
                  </Link>
                ))}
              </nav>
            ) : null}
          </div>
        )}

        {!rows ? (
          <div className="notice warn" role="alert">
            {problem || "Pairs could not load right now. Please try again in a minute."}
          </div>
        ) : rows.length === 0 ? (
          <p className="muted">No pairs found.</p>
        ) : (
          <LivePairsTable
            initialRows={rows}
            offset={q ? 0 : (page - 1) * 20}
            query={q ? `q=${encodeURIComponent(q)}` : `tab=${tab}&d=${d}&page=${page}`}
            pollSeconds={tab === "new" && !q ? 10 : 15}
          />
        )}

        {!q && rows && rows.length ? (
          <nav className="pager" aria-label="Pages">
            {page > 1 ? (
              <Link className="btn btn-sm" href={href({ tab, d, page: page - 1 })}>
                ← Previous
              </Link>
            ) : (
              <span />
            )}
            <span className="muted tiny">
              Page {page} of {MAX_PAGE}
            </span>
            {page < MAX_PAGE && rows.length >= 20 ? (
              <Link className="btn btn-sm" href={href({ tab, d, page: page + 1 })}>
                Next →
              </Link>
            ) : (
              <span />
            )}
          </nav>
        ) : null}

      </main>
      <Footer />
    </>
  );
}
