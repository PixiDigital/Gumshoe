import Link from "next/link";
import { AskButton } from "./AskWidget";
import { LearnMenu } from "./LearnMenu";
import { LogoMark } from "./Logo";
import { MobileMenu } from "./MobileMenu";
import { WalletButton } from "./wallet/WalletButton";
import { FREE_PER_DAY, GUEST_FREE_PER_DAY } from "@/lib/meter";


type Section = "explore" | "top" | "perps" | "terminal" | "analysis" | "ask" | "wallet" | "trace" | "watch" | null;

export function Header({ active = null }: { active?: Section }) {
  return (
    <header className="header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="Gumshoe home">
          <LogoMark size={30} />
          <span className="brand-name">gumshoe</span>
        </Link>
        <nav className="nav nav-desktop" aria-label="Main">
          <Link href="/#explore" aria-current={active === "explore" ? "page" : undefined}>
            Explore
          </Link>
          <Link href="/top" aria-current={active === "top" ? "page" : undefined}>
            Top 100
          </Link>
          <Link href="/terminal" aria-current={active === "terminal" ? "page" : undefined}>
            Terminal
          </Link>
          <Link href="/analysis" aria-current={active === "analysis" ? "page" : undefined}>
            Analysis
          </Link>
          <Link href="/wallet" aria-current={active === "wallet" ? "page" : undefined}>
            Wallet
          </Link>
          <Link href="/trace" aria-current={active === "trace" ? "page" : undefined}>
            Trace
          </Link>
          <Link href="/watch" aria-current={active === "watch" ? "page" : undefined}>
            Watch
          </Link>
          <LearnMenu />
        </nav>
        <div className="header-actions">
          <Link href="/how-to-use" className="btn btn-sm howto-btn">
            How to use
          </Link>
          <WalletButton />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}

const ABOUT = [
  { title: "Who holds it", text: "We check if a few wallets own most of the supply. If they sell, the price can crash." },
  { title: "Can you sell", text: "We show how much money is in the pools and how much a $500 sale would move the price." },
  { title: "Creator powers", text: "We check if the creator can still print new tokens or freeze your wallet." },
  { title: "Real activity", text: "We look at the last 24 hours: are people really trading, and are more people selling than buying?" },
];

export function Footer({ about = false }: { about?: boolean }) {
  return (
    <footer className={`footer${about ? " footer-rich" : ""}`}>
      {about ? (
        <section className="container site-about" aria-labelledby="about-title">
          <div className="site-about-intro">
            <Link href="/" className="brand" aria-label="Gumshoe home">
              <LogoMark size={40} />
              <span className="brand-name" style={{ fontSize: 26 }}>
                gumshoe
              </span>
            </Link>
            <h2 id="about-title" className="display">
              What is Gumshoe?
            </h2>
            <p className="tagline">Plain answers, no charts to decode. Who holds it, can you sell it, and what can the creator still do.</p>
            <p>
              A tool that tells you, in plain words, whether a Solana token looks risky before you buy it. Paste a token address or a ticker and get a score from 0 to
              100 with the reasons behind it. {GUEST_FREE_PER_DAY} checks a day are free with no wallet, {FREE_PER_DAY} a day with a connected wallet.
            </p>
            <div className="actions">
              <Link className="btn btn-primary btn-sm" href="/#explore">
                Check a token
              </Link>
              <AskButton className="btn btn-sm" />
            </div>
          </div>
          <div className="site-about-grid">
            {ABOUT.map((f, i) => (
              <div key={f.title} className="site-about-item">
                <span className="site-about-num">0{i + 1}</span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}
      <div className="container footer-inner">
        <span>Runs on Solana.</span>
        <span>Not financial advice. Always do your own research.</span>
      </div>
      <div className="container footer-powered">
        Powered by{" "}
        <a href="https://www.coingecko.com" target="_blank" rel="noopener noreferrer">
          CoinGecko
        </a>
        {" · "}
        <Link href="/terms">Terms</Link>
        {" · "}
        <Link href="/privacy">Privacy</Link>
        {" · "}
        <Link href="/cookie-notice">Cookies</Link>
      </div>
    </footer>
  );
}
