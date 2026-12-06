import type { Metadata } from "next";
import Link from "next/link";
import { Article } from "@/components/Article";
import { AskButton } from "@/components/AskWidget";
import { Footer, Header } from "@/components/Chrome";
import { WHAT_IS_SOLANA } from "@/content/solana";

export const metadata: Metadata = { title: "What is Solana?", description: "What Solana is, how it works, what SOL is used for and how it compares to other blockchains." };

export default function WhatIsSolanaPage() {
  return (
    <>
      <Header />
      <main className="container page">
        <Article
          eyebrow="Learn · Solana"
          title="What is"
          accent="Solana?"
          lead="A fast, low-cost public blockchain for payments, trading, apps and games. Here is how it works and why people use it."
          sections={WHAT_IS_SOLANA}
          footer={
            <>
              <div className="actions" style={{ paddingTop: 12 }}>
                <Link className="btn btn-primary" href="/learn/solana">
                  The full Solana series
                </Link>
                <Link className="btn" href="/learn/wallets">
                  Get a wallet
                </Link>
                <AskButton question="What should a beginner know before using Solana?" />
              </div>
              <p className="source-note">
                Want the official version? Read{" "}
                <a href="https://solana.com/learn/what-is-solana" target="_blank" rel="noopener noreferrer">
                  What is Solana on solana.com
                </a>
                .
              </p>
            </>
          }
        />
      </main>
      <Footer />
    </>
  );
}
