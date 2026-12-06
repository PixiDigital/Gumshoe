import type { Metadata } from "next";
import Link from "next/link";
import { Article } from "@/components/Article";
import { Footer, Header } from "@/components/Chrome";
import { WALLET_SECTIONS, WALLETS } from "@/content/solana";

export const metadata: Metadata = { title: "Solana wallets", description: "What a wallet is, the types of Solana wallets, and how to choose and use one safely." };

export default function WalletsPage() {
  const sections = WALLET_SECTIONS.map((s) =>
    s.id === "popular"
      ? {
          ...s,
          body: [
            ...s.body,
            <div className="wallet-grid" key="wallets">
              {WALLETS.map((w) => (
                <a key={w.name} className="wallet-card" href={w.url} target="_blank" rel="noopener noreferrer">
                  <b>{w.name}</b>
                  <em>{w.kind}</em>
                  <span>{w.text}</span>
                </a>
              ))}
            </div>,
            <p className="source-note" key="note">
              Listed for information only, not an endorsement. For the full directory of Solana wallets, see{" "}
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
    <>
      <Header />
      <main className="container page">
        <Article
          eyebrow="Learn · Wallets"
          title="Solana wallets,"
          accent="explained."
          lead="A wallet is how you hold, send and use crypto on Solana. Here is what wallets do, the different types, how to pick one and how to keep it safe."
          sections={sections}
          footer={
            <div className="actions" style={{ paddingTop: 12 }}>
              <Link className="btn btn-primary" href="/learn/solana">
                Learn about Solana
              </Link>
              <Link className="btn" href="/#explore">
                Check a token
              </Link>
            </div>
          }
        />
      </main>
      <Footer />
    </>
  );
}
