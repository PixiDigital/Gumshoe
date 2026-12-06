import type { Metadata } from "next";
import Link from "next/link";
import { Article, type ArticleSection } from "@/components/Article";
import { Footer, Header } from "@/components/Chrome";
import { ConsentControls } from "@/components/CookieBanner";
import { CONSENT_KEY } from "@/lib/consent";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = { title: "Cookie Notice", description: "Every cookie and browser storage item Gumshoe uses, why, and for how long." };

const mail = <a href={`mailto:${LEGAL.email}`}>{LEGAL.email}</a>;

type Row = { name: string; provider: string; purpose: string; type: string; duration: string };

function CookieTable({ rows, empty }: { rows: Row[]; empty?: string }) {
  return (
    <div className="table-wrap cookie-table">
      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Provider</th>
            <th>Purpose</th>
            <th>Type</th>
            <th>Duration</th>
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            rows.map((r) => (
              <tr key={r.name}>
                <td>
                  <code>{r.name}</code>
                </td>
                <td>{r.provider}</td>
                <td>{r.purpose}</td>
                <td>{r.type}</td>
                <td>{r.duration}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={5}>{empty}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

const NECESSARY: Row[] = [
  {
    name: "gs_session",
    provider: `${LEGAL.operator} (${LEGAL.company})`,
    purpose: "Keeps you signed in after you sign a message with your wallet. Holds only your wallet address and an expiry, signed by our server. HttpOnly, Secure, SameSite=Lax. Set only when you sign in.",
    type: "HTTP cookie (first party)",
    duration: "7 days, or until you sign out",
  },
  {
    name: CONSENT_KEY,
    provider: `${LEGAL.operator} (${LEGAL.company})`,
    purpose: "Remembers your choice in this cookie notice so the banner does not show again.",
    type: "Local storage",
    duration: "12 months",
  },
  {
    name: "SolanaMobileWalletAdapterDefaultAuthorizationCache",
    provider: "Solana Mobile Wallet Adapter (code that runs on our site)",
    purpose: "Only on Android, when you connect through Mobile Wallet Adapter: keeps the permission your wallet app gave and your public wallet address, so you do not have to approve again on every page.",
    type: "Local storage",
    duration: "Until you disconnect the wallet",
  },
];

const FUNCTIONAL: Row[] = [
  {
    name: "gumshoe_lang",
    provider: `${LEGAL.operator} (${LEGAL.company})`,
    purpose: "The language you chose for the Learn pages. Created only when you pick a language; sent to our server only so it can show Learn in that language.",
    type: "HTTP cookie (first party)",
    duration: "12 months",
  },
  {
    name: "gumshoe.portfolio.v1",
    provider: `${LEGAL.operator} (${LEGAL.company})`,
    purpose: "Your Portfolio list: token, amount and buy price. Created only when you add a position. Never sent to our server; only the token addresses are used to fetch prices.",
    type: "Local storage",
    duration: "Until you remove the positions or clear site data",
  },
  {
    name: "gumshoe:wallet-name",
    provider: `${LEGAL.operator} (${LEGAL.company})`,
    purpose: "The name of the wallet app you last connected (for example Phantom), so the site reconnects to the same app.",
    type: "Local storage",
    duration: "Until you disconnect the wallet",
  },
];

type Source = { host: string; company: string; when: string };

const LOADED: Source[] = [
  { host: "coin-images.coingecko.com, assets.coingecko.com", company: "CoinGecko", when: "Token logos and news images on most pages." },
  { host: "assets.geckoterminal.com", company: "CoinGecko (GeckoTerminal)", when: "Logos of new tokens and trading pools." },
  { host: "api.devnet.solana.com", company: "Solana Foundation (public Solana RPC)", when: "Only when you buy a check pack: your browser asks it for the latest block before your wallet signs the payment." },
  { host: "Addresses set by each NFT creator", company: "Varies (often IPFS or Arweave gateways)", when: "Only on a wallet scan, to show NFT pictures. Loaded without sending which page you came from." },
];

function SourceTable() {
  return (
    <div className="table-wrap cookie-table">
      <table className="table">
        <thead>
          <tr>
            <th>Server</th>
            <th>Company</th>
            <th>When</th>
          </tr>
        </thead>
        <tbody>
          {LOADED.map((r) => (
            <tr key={r.host}>
              <td>
                <code>{r.host}</code>
              </td>
              <td>{r.company}</td>
              <td>{r.when}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const SECTIONS: ArticleSection[] = [
  {
    id: "consent",
    title: "Consent management",
    body: [
      "You can change your choice at any time. It is saved in this browser only.",
      "Gumshoe sets no optional cookies today, so both choices keep the site working the same way. If we ever add analytics or other optional cookies, they will only run after you choose Accept.",
      <ConsentControls key="controls" />,
    ],
  },
  {
    id: "necessary",
    title: "Necessary cookies and storage",
    body: ["These are needed for sign-in, your wallet connection and this notice to work, so they cannot be turned off.", <CookieTable key="n" rows={NECESSARY} />],
  },
  {
    id: "functional",
    title: "Functional storage",
    body: [
      "These remember things you chose to do on the site. They are created only when you use the feature.",
      <CookieTable key="f" rows={FUNCTIONAL} />,
    ],
  },
  {
    id: "analytics",
    title: "Analytics and advertising cookies",
    body: [
      "Gumshoe uses no analytics, tracking or advertising cookies, no tracking pixels and no third-party scripts.",
      <CookieTable key="a" rows={[]} empty="None in use." />,
    ],
  },
  {
    id: "loaded",
    title: "Content your browser loads from other servers",
    body: [
      "Some pictures and one payment step are loaded by your browser straight from other servers. They set no cookies for this, but like any web request they see your IP address and browser type.",
      <SourceTable key="s" />,
    ],
  },
  {
    id: "server",
    title: "Services our server uses",
    body: [
      "These companies work for us in the background. They do not set cookies in your browser.",
      [
        "Vercel: hosts the site and runs our server code. Also passes Ask Gumshoe questions to the AI model (Vercel AI Gateway).",
        "OpenAI: the AI model that writes Ask Gumshoe answers. It receives the questions you type in the chat.",
        "Upstash: database for sign-in codes, credits, payment records and daily limits.",
        "CoinGecko: prices, charts, token data and news.",
        "Helius: Solana blockchain data, including the holdings of a wallet you scan.",
      ],
      <p key="more">
        What each of them receives is described in the <Link href="/privacy">Privacy Policy</Link>.
      </p>,
    ],
  },
  {
    id: "third",
    title: "Other sites",
    body: [
      "When you open a wallet app, share a report on X or follow a link to another site (such as Solscan or Jupiter), that site may set its own cookies under its own policy.",
    ],
  },
  {
    id: "contact",
    title: "Contact",
    body: [
      <p key="contact">
        Gumshoe is made by {LEGAL.company}. Questions about cookies or your data: {mail}. Last updated: {LEGAL.updated}.
      </p>,
    ],
  },
];

export default function CookieNoticePage() {
  return (
    <>
      <Header />
      <main className="container page">
        <Article eyebrow="Legal" title="Cookie" accent="Notice" lead="A full list of the cookies and browser storage Gumshoe uses, in line with GDPR and ePrivacy." sections={SECTIONS} />
      </main>
      <Footer />
    </>
  );
}
