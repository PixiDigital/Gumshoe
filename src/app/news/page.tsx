import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "@/components/Chrome";
import { NewsSection } from "@/components/NewsGrid";
import { getNewsPage } from "@/lib/coingecko/onchain";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Crypto news", description: "Live crypto news." };

const TOPICS = [
  { id: "all", label: "All news", coinId: undefined, title: "Latest crypto news" },
  { id: "solana", label: "Solana", coinId: "solana", title: "Solana news" },
  { id: "bitcoin", label: "Bitcoin", coinId: "bitcoin", title: "Bitcoin news" },
  { id: "ethereum", label: "Ethereum", coinId: "ethereum", title: "Ethereum news" },
] as const;

type Topic = (typeof TOPICS)[number]["id"];

export default async function NewsPage({ searchParams }: { searchParams: Promise<{ topic?: string; page?: string }> }) {
  const sp = await searchParams;
  const topic = TOPICS.find((t) => t.id === sp.topic) ?? TOPICS[0];
  const page = Math.min(20, Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1));
  const news = await getNewsPage({ coinId: topic.coinId, type: "news", page, perPage: 20 });
  const href = (t: Topic, p = 1) => `/news?${new URLSearchParams({ ...(t !== "all" ? { topic: t } : {}), ...(p > 1 ? { page: String(p) } : {}) })}`;

  return (
    <>
      <Header />
      <main className="container page stack">
        <div className="prose">
          <h1>Crypto news</h1>
          <p className="lead">Live headlines, updated every minute. Tap a story to read it on the publisher&apos;s site.</p>
        </div>
        <nav className="tabs" aria-label="News topics" style={{ width: "fit-content" }}>
          {TOPICS.map((t) => (
            <Link key={t.id} href={href(t.id)} className="tab" aria-current={t.id === topic.id ? "page" : undefined}>
              {t.label}
            </Link>
          ))}
        </nav>
        <NewsSection
          news={news ?? []}
          checked
          title={`${topic.title}${page > 1 ? ` · page ${page}` : ""}`}
          emptyText={news === null ? "News is not available right now. Please try again in a minute." : "No more news here."}
        />
        <div className="pager">
          {page > 1 ? (
            <Link className="btn btn-sm" href={href(topic.id, page - 1)}>
              Newer
            </Link>
          ) : null}
          {news && news.length >= 20 && page < 20 ? (
            <Link className="btn btn-sm" href={href(topic.id, page + 1)}>
              Older
            </Link>
          ) : null}
        </div>
      </main>
      <Footer />
    </>
  );
}
