import type { Metadata } from "next";
import Link from "next/link";
import { Article } from "@/components/Article";
import { AskButton } from "@/components/AskWidget";
import { LearnShell } from "@/components/learn/LearnShell";
import { NewsSection } from "@/components/NewsGrid";
import { learnText } from "@/content/learn";
import { getCoinMarkets, getNewsPage } from "@/lib/coingecko/onchain";
import { changeClass, fmtPct, fmtPrice, fmtUsd } from "@/lib/format";
import { getLearnLang } from "@/lib/learn-lang.server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = learnText((await getLearnLang()).lang).solana;
  return { title: t.metaTitle, description: t.metaDescription };
}

const LINKS: Record<string, { href: string; key: "whatIs" | "wallets" | "tokens" | "safety" }> = {
  "what-is-solana": { href: "/learn/solana/what-is-solana", key: "whatIs" },
  wallet: { href: "/learn/wallets", key: "wallets" },
  tokens: { href: "/#explore", key: "tokens" },
  safety: { href: "/learn/blockchain#risks", key: "safety" },
};

export default async function LearnSolanaPage() {
  const { lang, chosen } = await getLearnLang();
  const all = learnText(lang);
  const t = all.solana;
  const [markets, guides, news] = await Promise.all([
    getCoinMarkets(["solana"]),
    getNewsPage({ coinId: "solana", type: "guides", perPage: 8 }),
    getNewsPage({ coinId: "solana", type: "news", perPage: 8 }),
  ]);
  const sol = markets?.[0] ?? null;

  const sections = t.sections.map((s) =>
    LINKS[s.id]
      ? {
          ...s,
          body: [
            ...s.body,
            <Link key="more" className="btn btn-sm" href={LINKS[s.id].href}>
              {t.links[LINKS[s.id].key]}
            </Link>,
          ],
        }
      : s,
  );

  const stats = (
    <section className="stats" aria-label={t.stats.aria}>
      <div className="stat">
        <div className="label">{t.stats.price}</div>
        <div className="stat-value num">{fmtPrice(sol?.current_price ?? null)}</div>
        <div className={`stat-sub num ${changeClass(sol?.price_change_percentage_24h ?? null)}`}>{fmtPct(sol?.price_change_percentage_24h ?? null)} {t.stats.h24}</div>
      </div>
      <div className="stat">
        <div className="label">{t.stats.days7}</div>
        <div className={`stat-value num ${changeClass(sol?.price_change_percentage_7d_in_currency ?? null)}`}>{fmtPct(sol?.price_change_percentage_7d_in_currency ?? null)}</div>
      </div>
      <div className="stat">
        <div className="label">{t.stats.marketCap}</div>
        <div className="stat-value num">{fmtUsd(sol?.market_cap ?? null)}</div>
        <div className="stat-sub muted">{sol?.market_cap_rank ? `${t.stats.rank} #${sol.market_cap_rank}` : " "}</div>
      </div>
      <div className="stat">
        <div className="label">{t.stats.volume}</div>
        <div className="stat-value num">{fmtUsd(sol?.total_volume ?? null)}</div>
      </div>
      <div className="stat">
        <div className="label">{t.stats.ath}</div>
        <div className="stat-value num">{fmtPrice(sol?.ath ?? null)}</div>
      </div>
    </section>
  );

  return (
    <LearnShell lang={lang} chosen={chosen} stack>
      <Article
        eyebrow={t.eyebrow}
        title={t.title}
        accent={t.accent}
        lead={t.lead}
        tocLabel={all.ui.onThisPage}
        aside={stats}
        sections={sections}
        footer={
          <div className="actions" style={{ paddingTop: 12 }}>
            <Link className="btn btn-primary" href="/#explore">
              {t.explore}
            </Link>
            <Link className="btn" href="/perps/SOL">
              {t.perps}
            </Link>
            <AskButton question={t.askQuestion} />
          </div>
        }
      />
      {lang !== "en" ? <p className="source-note">{all.ui.englishArticles}</p> : null}
      <NewsSection news={guides ?? []} checked title={t.guides} emptyText={guides === null ? t.guidesUnavailable : t.noGuides} />
      <NewsSection news={news ?? []} checked title={t.news} emptyText={news === null ? t.newsUnavailable : t.noNews} />
      <p className="source-note">
        {t.official}{" "}
        <a href="https://solana.com/learn" target="_blank" rel="noopener noreferrer">
          solana.com/learn
        </a>
      </p>
    </LearnShell>
  );
}
