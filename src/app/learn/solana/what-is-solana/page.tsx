import type { Metadata } from "next";
import Link from "next/link";
import { Article } from "@/components/Article";
import { AskButton } from "@/components/AskWidget";
import { LearnShell } from "@/components/learn/LearnShell";
import { learnText } from "@/content/learn";
import { getLearnLang } from "@/lib/learn-lang.server";

export async function generateMetadata(): Promise<Metadata> {
  const t = learnText((await getLearnLang()).lang).whatIs;
  return { title: t.metaTitle, description: t.metaDescription };
}

export default async function WhatIsSolanaPage() {
  const { lang, chosen } = await getLearnLang();
  const all = learnText(lang);
  const t = all.whatIs;
  return (
    <LearnShell lang={lang} chosen={chosen}>
      <Article
        eyebrow={t.eyebrow}
        title={t.title}
        accent={t.accent}
        lead={t.lead}
        tocLabel={all.ui.onThisPage}
        sections={t.sections}
        footer={
          <>
            <div className="actions" style={{ paddingTop: 12 }}>
              <Link className="btn btn-primary" href="/learn/solana">
                {t.fullSeries}
              </Link>
              <Link className="btn" href="/learn/wallets">
                {t.getWallet}
              </Link>
              <AskButton question={t.askQuestion} />
            </div>
            <p className="source-note">
              {t.officialBefore}{" "}
              <a href="https://solana.com/learn/what-is-solana" target="_blank" rel="noopener noreferrer">
                {t.officialLink}
              </a>
              .
            </p>
          </>
        }
      />
    </LearnShell>
  );
}
