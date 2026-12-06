import type { Metadata } from "next";
import Link from "next/link";
import { Article } from "@/components/Article";
import { AskButton } from "@/components/AskWidget";
import { Footer, Header } from "@/components/Chrome";
import { BLOCKCHAIN_SECTIONS } from "@/content/blockchain";

export const metadata: Metadata = {
  title: "Learn blockchain",
  description: "What a blockchain is, how it works and what it is used for, explained step by step.",
};

export default function LearnBlockchainPage() {
  return (
    <>
      <Header />
      <main className="container page">
        <Article
          eyebrow="Learn · Blockchain"
          title="How blockchains work,"
          accent="from zero."
          lead="Everything you need to understand blockchains: blocks and hashes, nodes and consensus, keys and wallets, tokens, DeFi, and the risks. No jargon without an explanation."
          sections={BLOCKCHAIN_SECTIONS}
          footer={
            <div className="actions" style={{ paddingTop: 12 }}>
              <Link className="btn btn-primary" href="/learn/solana">
                Next: Learn about Solana
              </Link>
              <Link className="btn" href="/learn/wallets">
                Wallets guide
              </Link>
              <AskButton question="Explain how a blockchain works in very simple words" />
            </div>
          }
        />
      </main>
      <Footer />
    </>
  );
}
