import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "@/components/Chrome";
import { BuyPack } from "@/components/wallet/BuyPack";
import { FREE_PER_DAY, GUEST_FREE_PER_DAY, TRACE_PER_DAY } from "@/lib/meter";
import { PACKS, WALLET_SCAN_COST } from "@/lib/pricing";

export const metadata: Metadata = { title: "Pricing", description: "Free daily token checks, plus check packs paid on Solana." };

const FREE = [`${FREE_PER_DAY} token checks every day`, "Portfolio with live profit and loss", "Trend Scanner preview (top 5)", "Explore, Learn and live news", "Blinks on X and share cards"];

type Cell = string | boolean;
const COMPARE: { feature: string; free: Cell; paid: Cell }[] = [
  { feature: "Token risk checks", free: `${FREE_PER_DAY} per day (${GUEST_FREE_PER_DAY} with no wallet)`, paid: `${FREE_PER_DAY} per day, then 1 credit each` },
  { feature: "Track & trace: follow money, live tracking", free: `Free, ${TRACE_PER_DAY} traces a day`, paid: `Free, ${TRACE_PER_DAY} traces a day` },
  { feature: "Portfolio with live profit and loss", free: true, paid: true },
  { feature: "Explore, Learn and live news", free: true, paid: true },
  { feature: "Blinks on X and share cards", free: true, paid: true },
  { feature: "Trend Scanner (5 timeframes)", free: "Top 5 tokens", paid: "All 40, sort and search" },
  { feature: "Technical analysis on every token", free: false, paid: "RSI, MACD, ADX, Supertrend, levels" },
  { feature: "Who funded the wallets", free: "Verdict in the risk check", paid: "Every wallet, shared funders, new wallets" },
  { feature: "Pump & Dump detector", free: "Top 3 of each list", paid: "20 pumping + 20 dumping" },
  { feature: "Ask Gumshoe chat", free: false, paid: "Included" },
  { feature: "Scan your own wallet", free: false, paid: "Included" },
  { feature: "NFT check and scam-airdrop alerts", free: false, paid: "Included" },
  { feature: "Scan any other wallet", free: false, paid: `${WALLET_SCAN_COST} credits each` },
  { feature: "Credits", free: false, paid: "Never expire" },
];

function CellView({ v }: { v: Cell }) {
  if (v === true) return <span className="yes" aria-label="Included">✓</span>;
  if (v === false) return <span className="no" aria-label="Not included">–</span>;
  return <span>{v}</span>;
}

export default function PricingPage() {
  return (
    <>
      <Header />
      <main className="container page stack">
        <div className="stack" style={{ gap: 8, maxWidth: 720 }}>
          <p className="label">Pricing</p>
          <h1 className="display" style={{ margin: 0, fontSize: "clamp(30px, 5vw, 48px)" }}>
            Free to start. <span className="grad">Pay as you check.</span>
          </h1>
          <p className="muted">
            Try {GUEST_FREE_PER_DAY} checks a day with no wallet at all. Connect a wallet to start on the free plan. Buy any check pack, once, with USDC straight from your wallet, and you are on the paid plan: wallet
            scans unlock and credits cover extra checks. No subscription. Credits never expire.
          </p>
        </div>

        <div className="notice warn">
          <strong>Test mode:</strong> payments run on <strong>Solana devnet</strong> with free test USDC, not real money. Prices are fixed in USDC. Switch your wallet to
          devnet, get test USDC at{" "}
          <a href="https://faucet.circle.com" target="_blank" rel="noopener noreferrer">
            faucet.circle.com
          </a>{" "}
          (choose Solana Devnet) and a little test SOL for the network fee at{" "}
          <a href="https://faucet.solana.com" target="_blank" rel="noopener noreferrer">
            faucet.solana.com
          </a>
          .
        </div>

        <div className="plans">
          <section className="panel plan">
            <p className="label">Free · connect a wallet</p>
            <p className="plan-price">$0</p>
            <ul>
              {FREE.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <Link className="btn" href="/#explore">
              Start checking
            </Link>
          </section>
          {PACKS.map((p) => (
            <section key={p.id} className={`panel plan${p.id === "plus" ? " plan-hot" : ""}`}>
              <p className="label">{p.label}</p>
              <p className="plan-price">
                {p.usdc} <span>USDC</span>
              </p>
              <p className="plan-credits">{p.credits} credits</p>
              <p className="muted">{p.note}</p>
              <BuyPack pack={p} />
            </section>
          ))}
        </div>

        <section className="panel" aria-labelledby="compare-title">
          <div className="panel-title">
            <h2 id="compare-title" className="label">
              Free vs paid plan
            </h2>
          </div>
          <div className="table-wrap">
            <table className="table compare">
              <thead>
                <tr>
                  <th>What you get</th>
                  <th>Free plan</th>
                  <th>Paid plan (any pack)</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map((r) => (
                  <tr key={r.feature}>
                    <td>{r.feature}</td>
                    <td>
                      <CellView v={r.free} />
                    </td>
                    <td>
                      <CellView v={r.paid} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted tiny" style={{ margin: "12px 0 0" }}>
            Without a connected wallet you can browse Explore, Learn and news and run {GUEST_FREE_PER_DAY} token checks a day. They show the same as the free plan.
            Not sure where to start? Read <Link href="/how-to-use">How to use Gumshoe</Link>.
          </p>
        </section>

        <section className="panel stack" style={{ gap: 8 }}>
          <p className="label">API for apps and bots</p>
          <p className="muted" style={{ margin: 0 }}>
            A risk-score API for Telegram groups, trading bots and wallets is coming after launch. Want early access? Ask Gumshoe or follow us on X.
          </p>
        </section>
        <p className="muted tiny">
          Payments are checked on-chain before credits are added. Each transaction can only be used once. Not financial advice.
        </p>
      </main>
      <Footer />
    </>
  );
}
