import type { Metadata } from "next";
import Link from "next/link";
import { Article, type ArticleSection } from "@/components/Article";
import { Footer, Header } from "@/components/Chrome";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = { title: "Terms of Use", description: "The rules for using Gumshoe, on the web and in the Gumshoe app." };

const mail = <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>;

const SECTIONS: ArticleSection[] = [
  {
    id: "about",
    title: "What Gumshoe is",
    body: [
      `${LEGAL.operator} is an information tool. It reads public Solana blockchain and market data and turns it into a risk score with plain-English reasons. These terms apply to the website and to the Gumshoe app. By using either you accept them.`,
    ],
  },
  {
    id: "advice",
    title: "Not financial advice",
    body: [
      "Scores, reports, charts, signals and Ask Gumshoe answers are information, not financial, investment, legal or tax advice. They can be wrong, incomplete or out of date: data sources can fail and token creators can change a token after a check. A low risk score does not mean a token is safe, and a high one does not mean it is a scam.",
      "You decide what to buy or sell and you carry the risk. Crypto assets can lose all their value. Always do your own research.",
    ],
  },
  {
    id: "wallet",
    title: "Your wallet",
    body: [
      "You sign in by signing a message with your own Solana wallet. Gumshoe never holds your funds and never asks for your seed phrase or private key. Anyone who asks for them in Gumshoe's name is a scammer. You are responsible for your wallet and for every transaction you approve in it.",
    ],
  },
  {
    id: "payments",
    title: "Check packs and credits",
    body: [
      <p key="pay">
        Check packs are paid in USDC at a fixed price, directly from your wallet, as shown on the <Link href="/pricing">Pricing</Link> page. While Gumshoe is in test mode, payments
        run on Solana devnet with test USDC that has no value.
      </p>,
      "Blockchain payments cannot be reversed. Credits are added after the payment is confirmed on the blockchain, do not expire, cannot be transferred or exchanged for money, and are lost if you ask us to delete your data. If a payment went through but no credits arrived, write to us with the transaction signature.",
    ],
  },
  {
    id: "use",
    title: "Fair use",
    body: [
      [
        "No abuse: do not try to break, overload or get around the limits of the service, for example by scripting requests or creating wallets to get more free checks.",
        "No misuse: do not use Gumshoe to break the law or to mislead others, for example by passing off edited reports as real.",
        "Limits: we may limit, pause or block access that breaks these rules.",
      ],
    ],
  },
  {
    id: "service",
    title: "The service",
    body: [
      "Gumshoe is provided as it is. We work to keep it available and correct but cannot promise that it is always online, error-free or that every feature stays the same. We may change or end features.",
      "As far as the law allows, we are not liable for losses from trading decisions, from data errors, or from the service being unavailable. Nothing in these terms limits liability that cannot be limited by law.",
    ],
  },
  {
    id: "data",
    title: "Data from others",
    body: [
      <p key="data">
        Market data is provided by CoinGecko. Blockchain data comes from Solana. Their content belongs to them. How we handle your data is described in the{" "}
        <Link href="/privacy">Privacy Policy</Link>.
      </p>,
    ],
  },
  {
    id: "contact",
    title: "Changes and contact",
    body: [
      <p key="contact">
        If these terms change, the new version is posted here with a new date. Last updated: {LEGAL.updated}. Questions and support: {mail}.
      </p>,
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      <Header />
      <main className="container page">
        <Article eyebrow="Legal" title="Terms of" accent="Use" lead="The rules for using Gumshoe, on the web and in the Gumshoe app." sections={SECTIONS} />
      </main>
      <Footer />
    </>
  );
}
