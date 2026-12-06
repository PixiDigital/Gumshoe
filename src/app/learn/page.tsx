import type { Metadata } from "next";
import Link from "next/link";
import { AskButton } from "@/components/AskWidget";
import { Footer, Header } from "@/components/Chrome";
import { NewsSection } from "@/components/NewsGrid";
import { getNewsPage } from "@/lib/coingecko/onchain";
import type { NewsItem } from "@/lib/coingecko/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Learn crypto", description: "Crypto basics in plain words, plus live guides." };

const LESSONS = [
  {
    title: "What is a token?",
    text: "A token is a digital asset that lives on a blockchain. Anyone can create one in minutes, which is why there are millions of them and why many are worthless or scams.",
  },
  {
    title: "What is a wallet?",
    text: "A wallet holds the keys that control your tokens. Whoever has your seed phrase owns your money. Never type it into a website and never share it with anyone, including support staff.",
  },
  {
    title: "Market cap and price",
    text: "A low price does not mean a token is cheap. What matters is the market cap: price times supply. A $0.0001 token with a trillion tokens is worth $100 million.",
  },
  {
    title: "Liquidity: can you sell?",
    text: "Tokens trade in pools of money. If the pool is small, even a small sale moves the price a lot, and you may get much less than the chart shows.",
  },
  {
    title: "Holders: who owns it?",
    text: "If a few wallets own most of the supply, they can sell at any moment and crash the price. Spread-out ownership is usually healthier.",
  },
  {
    title: "Creator powers",
    text: "On Solana, a token's creator can keep the power to print more tokens (mint authority) or freeze wallets (freeze authority). Both should normally be switched off.",
  },
  {
    title: "Rug pulls and honeypots",
    text: "A rug pull is when the creators drain the pool or dump their tokens. A honeypot lets you buy but blocks you from selling. Gumshoe checks the signs of both.",
  },
  {
    title: "How to stay safe",
    text: "Check the token address, not just the ticker. Only risk money you can lose. Be careful with tokens that pump hard with no news. If something sounds too good to be true, it is.",
  },
];

function mergeGuides(lists: Array<NewsItem[] | null>): NewsItem[] {
  const seen = new Set<string>();
  return lists
    .flatMap((l) => l ?? [])
    .filter((n) => (seen.has(n.url) ? false : (seen.add(n.url), true)))
    .sort((a, b) => Date.parse(b.posted_at) - Date.parse(a.posted_at))
    .slice(0, 12);
}

export default async function LearnPage() {
  const lists = await Promise.all(["bitcoin", "ethereum", "solana"].map((id) => getNewsPage({ coinId: id, type: "guides", perPage: 8 })));
  const guides = mergeGuides(lists);

  return (
    <>
      <Header />
      <main className="container page stack">
        <div className="prose">
          <h1>
            Learn crypto, <span className="grad">the simple way.</span>
          </h1>
          <p className="lead">Eight short lessons that explain what Gumshoe checks and why it matters. Then keep learning with live guides.</p>
        </div>

        <div className="lesson-grid">
          {LESSONS.map((l, i) => (
            <section key={l.title} className="panel lesson">
              <span className="num">{String(i + 1).padStart(2, "0")}</span>
              <h2>{l.title}</h2>
              <p>{l.text}</p>
            </section>
          ))}
        </div>

        <div className="actions">
          <Link className="btn btn-primary" href="/#explore">
            Check a token
          </Link>
          <Link className="btn" href="/learn/solana">
            Learn about Solana
          </Link>
          <AskButton question="Explain how to spot a rug pull, in simple words" />
        </div>

        <NewsSection
          news={guides}
          checked
          title="Guides"
          emptyText={lists.every((l) => l === null) ? "Guides are not available right now." : "No guides right now."}
        />
      </main>
      <Footer />
    </>
  );
}
