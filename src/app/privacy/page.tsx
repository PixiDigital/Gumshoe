import type { Metadata } from "next";
import { Article, type ArticleSection } from "@/components/Article";
import { Footer, Header } from "@/components/Chrome";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = { title: "Privacy Policy", description: "What Gumshoe stores, why, for how long, and how to have it deleted." };

const mail = <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>;

const SECTIONS: ArticleSection[] = [
  {
    id: "short",
    title: "In short",
    body: [
      "Gumshoe has no accounts, no passwords and no email sign-up. You sign in by signing a short message with your Solana wallet. We store as little as we can: your wallet address with your credits, short-lived counters, and a hashed form of your IP address for abuse limits.",
      "We do not sell data, show ads or use tracking cookies.",
    ],
  },
  {
    id: "what",
    title: "What we store",
    body: [
      [
        "Wallet address: after you sign in, with your credit balance, and whether you bought a check pack. Kept until you ask us to delete it.",
        "Sign-in cookie: one HttpOnly cookie (gs_session) that holds your wallet address and an expiry, signed by our server. It lasts 7 days or until you sign out.",
        "Usage counters: how many free checks you used today, and which tokens and wallets you already checked or unlocked today. They expire after 2 days.",
        "Hashed IP address: your IP address is turned into a one-way hash before it is used for rate limits and the daily free-check cap. We never store the raw address. These counters expire within 2 days.",
        "Payments: the transaction signature of each check pack you buy, kept for 90 days so the same payment cannot be used twice. Payments themselves are public on the Solana blockchain.",
        "Sign-in challenges: a one-time code for each sign-in attempt, deleted when used or after a few minutes.",
      ],
    ],
  },
  {
    id: "device",
    title: "Stored on your device only",
    body: [
      "Your Portfolio list and the name of the wallet app you last used are kept in your browser's local storage. They never leave your device. Clearing your browser data removes them.",
    ],
  },
  {
    id: "public",
    title: "Public blockchain data",
    body: [
      "Token checks and wallet scans read public data from the Solana blockchain and from CoinGecko. When you scan a wallet, its address is sent to our Solana data provider to read its holdings. Anything on the blockchain is public and cannot be deleted by us or by anyone.",
    ],
  },
  {
    id: "ask",
    title: "Ask Gumshoe chat",
    body: [
      "Questions you type into Ask Gumshoe are sent to an AI model through the Vercel AI Gateway to write the answer. We do not save the conversation; it lives in your browser tab and is gone when you close it. Do not type private information such as seed phrases into the chat. Gumshoe will never ask for them.",
    ],
  },
  {
    id: "providers",
    title: "Service providers",
    body: [
      [
        "Vercel: hosts the site and the Ask Gumshoe AI Gateway. Its servers see your IP address when you load a page.",
        "Upstash: stores the data listed above.",
        "CoinGecko and Solana RPC providers: market and blockchain data. They receive token and wallet addresses, not who you are.",
      ],
      "When you share a report on X or open a wallet app, that service's own privacy policy applies.",
    ],
  },
  {
    id: "delete",
    title: "Delete your data",
    body: [
      <p key="delete">
        Email {mail} from any address with the wallet address you want removed. We may ask you to sign a short message with that wallet to prove it is yours. We
        then delete everything stored under it, including unused credits, within 30 days and confirm by email.
      </p>,
      "To remove the sign-in cookie right away, use Sign out. To remove the data on your device, clear this site's data in your browser.",
    ],
  },
  {
    id: "rights",
    title: "Your rights",
    body: [
      <p key="rights">
        You can ask what we store about your wallet, ask for a copy, ask us to correct or delete it, and object to its use. Write to {mail}. You can also
        complain to your local data protection authority.
      </p>,
    ],
  },
  {
    id: "changes",
    title: "Changes",
    body: [`If this policy changes, the new version is posted here with a new date. Last updated: ${LEGAL.updated}.`],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main className="container page">
        <Article eyebrow="Legal" title="Privacy" accent="Policy" lead={`What ${LEGAL.operator} stores, why, for how long, and how to have it deleted.`} sections={SECTIONS} />
      </main>
      <Footer />
    </>
  );
}
