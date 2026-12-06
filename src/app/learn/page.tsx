import type { Metadata } from "next";
import Link from "next/link";
import { AskButton } from "@/components/AskWidget";
import { LearnShell } from "@/components/learn/LearnShell";
import { NewsSection } from "@/components/NewsGrid";
import { getNewsPage } from "@/lib/coingecko/onchain";
import type { NewsItem } from "@/lib/coingecko/types";
import { learnText } from "@/content/learn";
import { getLearnLang } from "@/lib/learn-lang.server";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const t = learnText((await getLearnLang()).lang).index;
  return { title: t.metaTitle, description: t.metaDescription };
}

function mergeGuides(lists: Array<NewsItem[] | null>): NewsItem[] {
  const seen = new Set<string>();
  return lists
    .flatMap((l) => l ?? [])
    .filter((n) => (seen.has(n.url) ? false : (seen.add(n.url), true)))
    .sort((a, b) => Date.parse(b.posted_at) - Date.parse(a.posted_at))
    .slice(0, 12);
}

export default async function LearnPage() {
  const { lang, chosen } = await getLearnLang();
  const all = learnText(lang);
  const t = all.index;
  const lists = await Promise.all(["bitcoin", "ethereum", "solana"].map((id) => getNewsPage({ coinId: id, type: "guides", perPage: 8 })));
  const guides = mergeGuides(lists);

  return (
    <LearnShell lang={lang} chosen={chosen} stack>
      <div className="prose">
        <h1>
          {t.title} <span className="grad">{t.accent}</span>
        </h1>
        <p className="lead">{t.lead}</p>
      </div>

      <div className="lesson-grid">
        {t.lessons.map((l, i) => (
          <section key={l.title} className="panel lesson">
            <span className="num">{String(i + 1).padStart(2, "0")}</span>
            <h2>{l.title}</h2>
            <p>{l.text}</p>
          </section>
        ))}
      </div>

      <div className="actions">
        <Link className="btn btn-primary" href="/#explore">
          {all.ui.checkToken}
        </Link>
        <Link className="btn" href="/learn/solana">
          {all.ui.learnSolana}
        </Link>
        <AskButton question={t.askQuestion} />
      </div>

      {lang !== "en" ? <p className="source-note">{all.ui.englishArticles}</p> : null}
      <NewsSection news={guides} checked title={t.guides} emptyText={lists.every((l) => l === null) ? t.guidesUnavailable : t.noGuides} />
    </LearnShell>
  );
}
