import type { Metadata } from "next";
import Link from "next/link";
import { Footer, Header } from "@/components/Chrome";
import { WatchView } from "@/components/watch/WatchView";

export const metadata: Metadata = {
  title: "Watch Solana projects live",
  description: "Gumshoe watches Solana projects on its own: suspicious wallets, flash loans, money leaving, sharp TVL drops. Live findings and Telegram alerts with your own rules. Free.",
};

export default function WatchPage() {
  return (
    <>
      <Header active="watch" />
      <main className="container page stack" style={{ maxWidth: 1100 }}>
        <div className="stack" style={{ gap: 10 }}>
          <p className="label">Watch · live · free</p>
          <h1 className="display" style={{ margin: 0, fontSize: "clamp(30px, 5vw, 48px)" }}>
            Catch it <span className="grad">while it happens.</span>
          </h1>
          <p className="muted" style={{ maxWidth: 780 }}>
            Gumshoe watches Solana projects on its own. Every minute it reads their new transactions and looks for what comes before and during a hack: fresh wallets
            trying again and again, flash loans, money leaving other accounts, new tokens minted, and a TVL that suddenly falls. Pick a project to scan it or to get
            alerts on Telegram with your own rules. To look back at a past attack, use <Link href="/trace">Track &amp; trace</Link>.
          </p>
        </div>
        <WatchView />
        <p className="muted tiny">
          Findings are signals to check, not proof: a busy program is sampled, and a big swap can be a normal trade. Every finding links to the wallet and the
          transaction so you can see for yourself. Not financial advice.
        </p>
      </main>
      <Footer />
    </>
  );
}
