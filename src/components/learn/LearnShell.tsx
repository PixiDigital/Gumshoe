import type { ReactNode } from "react";
import { Footer, Header } from "@/components/Chrome";
import { learnText } from "@/content/learn";
import { LANG_TAG, type LearnLang } from "@/lib/learn-lang";
import { LearnLanguage } from "./LearnLanguage";

/** Header, language button and footer around a Learn page; marks the content with its language. */
export function LearnShell({ lang, chosen, stack = false, children }: { lang: LearnLang; chosen: boolean; stack?: boolean; children: ReactNode }) {
  const t = learnText(lang).ui;
  return (
    <>
      <Header />
      <main className={`container page${stack ? " stack" : ""}`} lang={LANG_TAG[lang]}>
        <div className="learn-lang-bar">
          <LearnLanguage key={lang} lang={lang} chosen={chosen} label={t.language} title={t.popupTitle} text={t.popupText} />
        </div>
        {children}
      </main>
      <Footer />
    </>
  );
}
