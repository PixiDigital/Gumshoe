import type { Metadata } from "next";
import { Footer, Header } from "@/components/Chrome";
import { TopCoins } from "@/components/TopCoins";
import { MissingApiKeyError } from "@/lib/coingecko/http";
import { loadTopPage, type TopPage } from "@/lib/coingecko/markets";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Top 100 crypto",
  description: "The 100 largest cryptocurrencies by market cap, with live prices, 1h, 24h and 7d changes, trending coins and top gainers.",
};

export default async function TopPage() {
  let page: TopPage | null = null;
  let problem = "";
  try {
    page = await loadTopPage();
  } catch (err) {
    problem = err instanceof MissingApiKeyError ? "The data connection is not set up yet." : "";
  }

  return (
    <>
      <Header active="top" />
      <main className="container page stack">
        <div className="stack" style={{ gap: 6 }}>
          <p className="label">Top 100</p>
          <h1 className="display" style={{ margin: 0, fontSize: "clamp(28px, 4.5vw, 42px)" }}>
            Crypto prices by <span className="grad">market cap.</span>
          </h1>
        </div>

        {page ? (
          <TopCoins initial={page} />
        ) : (
          <div className="notice warn" role="alert">
            {problem || "Prices could not load right now. Please try again in a minute."}
          </div>
        )}

        <p className="muted tiny" style={{ margin: 0 }}>
          Prices refresh every 30 seconds. Not financial advice.
        </p>
      </main>
      <Footer />
    </>
  );
}
