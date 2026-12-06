import Link from "next/link";
import { Footer, Header } from "@/components/Chrome";
import { LiveRefresh } from "@/components/LiveRefresh";
import { HatLogo } from "@/components/HatLogo";
import { SearchForm } from "@/components/SearchForm";
import { MissingApiKeyError } from "@/lib/coingecko/http";
import { getLatestNews } from "@/lib/coingecko/onchain";
import { ExploreTable } from "@/components/ExploreTable";
import { NewsSection } from "@/components/NewsGrid";
import { EXPLORE_TABS, getExploreRows, type ExploreRow, type ExploreTab } from "@/lib/explore";

export const dynamic = "force-dynamic";

const isTab = (v: unknown): v is ExploreTab => EXPLORE_TABS.some((t) => t.id === v);



export default async function Home({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const sp = await searchParams;
  const tab: ExploreTab = isTab(sp.tab) ? sp.tab : "traded";

  let rows: ExploreRow[] | null = null;
  let news: Awaited<ReturnType<typeof getLatestNews>> = null;
  let noKey = false;
  try {
    [rows, news] = await Promise.all([getExploreRows(tab), getLatestNews(12)]);
  } catch (err) {
    if (err instanceof MissingApiKeyError) noKey = true;
  }

  return (
    <>
      <Header active={tab === "perps" ? "perps" : null} />
      <LiveRefresh seconds={60} />
      <main className="container">
        <section className="hero hero-hat">
          <h1 className="rise">
            Check any{" "}
            <span className="hat-word">
              <HatLogo />
              <span className="hat-text">Solana</span>
            </span>{" "}
            token <span className="grad">in 5 seconds.</span>
          </h1>
          <div className="hero-search rise rise-2">
            <SearchForm large />
          </div>
        </section>

        <section id="explore" className="stack explore" aria-labelledby="explore-title" style={{ paddingBottom: 40, scrollMarginTop: 80 }}>
          <div className="explore-head">
            <h2 id="explore-title" className="display">
              Explore
            </h2>
            <nav className="tabs" aria-label="Explore lists">
              {EXPLORE_TABS.map((t) => (
                <Link key={t.id} href={t.id === "traded" ? "/#explore" : `/?tab=${t.id}#explore`} className="tab" aria-current={t.id === tab ? "page" : undefined} scroll={false}>
                  {t.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="panel scroll-panel" style={{ padding: "6px 8px" }}>
            {noKey ? (
              <p className="muted" style={{ padding: 12 }}>The data connection is not set up yet (missing API key).</p>
            ) : rows === null ? (
              <p className="muted" style={{ padding: 12 }}>This list is not available right now.</p>
            ) : rows.length === 0 ? (
              <p className="muted" style={{ padding: 12 }}>Nothing to show.</p>
            ) : (
              <ExploreTable rows={rows} tab={tab} />
            )}
          </div>
        </section>

        <div style={{ paddingBottom: 40 }}>
          <NewsSection news={news ?? []} checked title="Latest crypto news" emptyText={noKey ? "News needs the data connection (missing API key)." : news === null ? "News is not available right now." : "No news right now."} />
        </div>
      </main>
      <Footer about />
    </>
  );
}
