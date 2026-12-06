import type { Metadata } from "next";
import Link from "next/link";
import { Article } from "@/components/Article";
import { AskButton } from "@/components/AskWidget";
import { Footer, Header } from "@/components/Chrome";
import { NewsSection } from "@/components/NewsGrid";
import { SOLANA_SERIES } from "@/content/solana";
import { getCoinMarkets, getNewsPage } from "@/lib/coingecko/onchain";
import { changeClass, fmtPct, fmtPrice, fmtUsd } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Learn about Solana", description: "A 10-part beginner series on Solana with live SOL data, guides and news." };

const LINKS: Record<string, { href: string; label: string }> = {
  "what-is-solana": { href: "/learn/solana/what-is-solana", label: "Read: What is Solana?" },
  wallet: { href: "/learn/wallets", label: "Read: Wallets guide" },
  tokens: { href: "/#explore", label: "Check a token" },
  safety: { href: "/learn/blockchain#risks", label: "Read: Risks and scams" },
};

export default async function LearnSolanaPage() {
  const [markets, guides, news] = await Promise.all([
    getCoinMarkets(["solana"]),
    getNewsPage({ coinId: "solana", type: "guides", perPage: 8 }),
    getNewsPage({ coinId: "solana", type: "news", perPage: 8 }),
  ]);
  const sol = markets?.[0] ?? null;

  const sections = SOLANA_SERIES.map((s) =>
    LINKS[s.id]
      ? {
          ...s,
          body: [
            ...s.body.filter((b) => typeof b !== "string" || !b.startsWith("Read the full") && !b.startsWith("See the Wallets")),
            <Link key="more" className="btn btn-sm" href={LINKS[s.id].href}>
              {LINKS[s.id].label}
            </Link>,
          ],
        }
      : s,
  );

  const stats = (
    <section className="stats" aria-label="SOL live market data">
      <div className="stat">
        <div className="label">SOL price</div>
        <div className="stat-value num">{fmtPrice(sol?.current_price ?? null)}</div>
        <div className={`stat-sub num ${changeClass(sol?.price_change_percentage_24h ?? null)}`}>{fmtPct(sol?.price_change_percentage_24h ?? null)} 24h</div>
      </div>
      <div className="stat">
        <div className="label">7 days</div>
        <div className={`stat-value num ${changeClass(sol?.price_change_percentage_7d_in_currency ?? null)}`}>{fmtPct(sol?.price_change_percentage_7d_in_currency ?? null)}</div>
      </div>
      <div className="stat">
        <div className="label">Market cap</div>
        <div className="stat-value num">{fmtUsd(sol?.market_cap ?? null)}</div>
        <div className="stat-sub muted">{sol?.market_cap_rank ? `Rank #${sol.market_cap_rank}` : " "}</div>
      </div>
      <div className="stat">
        <div className="label">Volume 24h</div>
        <div className="stat-value num">{fmtUsd(sol?.total_volume ?? null)}</div>
      </div>
      <div className="stat">
        <div className="label">All-time high</div>
        <div className="stat-value num">{fmtPrice(sol?.ath ?? null)}</div>
      </div>
    </section>
  );

  return (
    <>
      <Header />
      <main className="container page stack">
        <Article
          eyebrow="Learn · Solana · 10-part series"
          title="Learn about"
          accent="Solana."
          lead="Ten short lessons that take you from zero to confident on Solana: wallets, fees, staking, tokens, DeFi, apps and staying safe. Live SOL numbers."
          aside={stats}
          sections={sections}
          footer={
            <div className="actions" style={{ paddingTop: 12 }}>
              <Link className="btn btn-primary" href="/#explore">
                Explore Solana tokens
              </Link>
              <Link className="btn" href="/perps/SOL">
                SOL perps
              </Link>
              <AskButton question="Explain Solana to a beginner and what to watch out for" />
            </div>
          }
        />
        <NewsSection news={guides ?? []} checked title="Solana guides" emptyText={guides === null ? "Guides are not available right now." : "No guides right now."} />
        <NewsSection news={news ?? []} checked title="Solana news" emptyText={news === null ? "News is not available right now." : "No Solana news right now."} />
        <p className="source-note">
          Official resources:{" "}
          <a href="https://solana.com/learn" target="_blank" rel="noopener noreferrer">
            solana.com/learn
          </a>
        </p>
      </main>
      <Footer />
    </>
  );
}
