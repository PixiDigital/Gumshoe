import type { Metadata } from "next";
import { Footer, Header } from "@/components/Chrome";
import { Portfolio } from "@/components/portfolio/Portfolio";

export const metadata: Metadata = { title: "Portfolio", description: "Track your Solana tokens with live prices and see your profit or loss. Saved privately in your browser." };

export default function PortfolioPage() {
  return (
    <>
      <Header />
      <main className="container page stack">
        <div className="stack" style={{ gap: 8 }}>
          <p className="label">Portfolio</p>
          <h1 className="display" style={{ margin: 0, fontSize: "clamp(28px, 4.5vw, 44px)" }}>
            Your tokens, <span className="grad">live.</span>
          </h1>
          <p className="muted" style={{ maxWidth: 640 }}>
            Add what you hold and what you paid. Prices update every minute, so you always see what you are up or down. Free, and private: your list stays in
            this browser.
          </p>
        </div>
        <Portfolio />
        <p className="muted tiny">Not financial advice.</p>
      </main>
      <Footer />
    </>
  );
}
