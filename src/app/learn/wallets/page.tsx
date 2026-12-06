import type { Metadata } from "next";
import Link from "next/link";
import { Article } from "@/components/Article";
import { LearnShell } from "@/components/learn/LearnShell";
import { learnText } from "@/content/learn";
import { getLearnLang } from "@/lib/learn-lang.server";

/** Well-known Solana wallets. Links go to their official sites. */
const WALLETS = [
  { name: "Phantom", url: "https://phantom.com" },
  { name: "Solflare", url: "https://solflare.com" },
  { name: "Backpack", url: "https://backpack.app" },
  { name: "Ledger", url: "https://www.ledger.com" },
];

export async function generateMetadata(): Promise<Metadata> {
  const t = learnText((await getLearnLang()).lang).wallets;
  return { title: t.metaTitle, description: t.metaDescription };
}

export default async function WalletsPage() {
  const { lang, chosen } = await getLearnLang();
  const all = learnText(lang);
  const t = all.wallets;
  const sections = t.sections.map((s) =>
    s.id === "popular"
      ? {
          ...s,
          body: [
            ...s.body,
            <div className="wallet-grid" key="wallets">
              {WALLETS.map((w, i) => (
                <a key={w.name} className="wallet-card" href={w.url} target="_blank" rel="noopener noreferrer">
                  <b>{w.name}</b>
                  <em>{t.cards[i]?.kind}</em>
                  <span>{t.cards[i]?.text}</span>
                </a>
              ))}
            </div>,
            <p className="source-note" key="note">
              {t.noteBefore}{" "}
              <a href="https://solana.com/wallets" target="_blank" rel="noopener noreferrer">
                solana.com/wallets
              </a>
              .
            </p>,
          ],
        }
      : s,
  );
  return (
    <LearnShell lang={lang} chosen={chosen}>
      <Article
        eyebrow={t.eyebrow}
        title={t.title}
        accent={t.accent}
        lead={t.lead}
        tocLabel={all.ui.onThisPage}
        sections={sections}
        footer={
          <div className="actions" style={{ paddingTop: 12 }}>
            <Link className="btn btn-primary" href="/learn/solana">
              {all.ui.learnSolana}
            </Link>
            <Link className="btn" href="/#explore">
              {all.ui.checkToken}
            </Link>
          </div>
        }
      />
    </LearnShell>
  );
}
