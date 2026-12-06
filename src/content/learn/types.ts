import type { ArticleSection } from "@/components/Article";

interface PageHead {
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  accent: string;
  lead: string;
}

/** Every piece of text on the Learn pages, for one language. */
export interface LearnText {
  ui: {
    onThisPage: string;
    language: string;
    popupTitle: string;
    popupText: string;
    englishArticles: string;
    checkToken: string;
    learnSolana: string;
    walletsGuide: string;
  };
  index: {
    metaTitle: string;
    metaDescription: string;
    title: string;
    accent: string;
    lead: string;
    lessons: { title: string; text: string }[];
    askQuestion: string;
    guides: string;
    guidesUnavailable: string;
    noGuides: string;
  };
  blockchain: PageHead & {
    sections: ArticleSection[];
    next: string;
    askQuestion: string;
  };
  solana: PageHead & {
    sections: ArticleSection[];
    links: { whatIs: string; wallets: string; tokens: string; safety: string };
    stats: { aria: string; price: string; days7: string; marketCap: string; rank: string; volume: string; ath: string; h24: string };
    explore: string;
    perps: string;
    askQuestion: string;
    guides: string;
    news: string;
    guidesUnavailable: string;
    noGuides: string;
    newsUnavailable: string;
    noNews: string;
    official: string;
  };
  whatIs: PageHead & {
    sections: ArticleSection[];
    fullSeries: string;
    getWallet: string;
    askQuestion: string;
    officialBefore: string;
    officialLink: string;
  };
  wallets: PageHead & {
    sections: ArticleSection[];
    /** kind and text for Phantom, Solflare, Backpack and Ledger, in that order. */
    cards: { kind: string; text: string }[];
    noteBefore: string;
  };
}
