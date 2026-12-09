import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Article, type ArticleSection } from "@/components/Article";
import { Footer, Header } from "@/components/Chrome";
import { FREE_PER_DAY, GUEST_FREE_PER_DAY } from "@/lib/meter";
import { PACKS, WALLET_SCAN_COST } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "How to use Gumshoe",
  description: "A step by step guide with pictures: find a token, run the risk check, read the score, and connect a wallet safely.",
};

const EXAMPLE = "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263";

/** Pixel size of each screenshot in public/how-to, and how wide it is shown, so pictures stay small and sharp. */
const SIZES: Record<string, [number, number, number]> = {
  home: [1100, 447, 640], search: [1100, 203, 520], explore: [1100, 547, 640], "token-top": [1100, 395, 640], "run-check": [621, 425, 360],
  score: [520, 972, 320], signals: [1100, 383, 640], funding: [1100, 466, 640], share: [1100, 619, 520], top: [1100, 481, 600],
  terminal: [1100, 481, 600], analysis: [1100, 481, 600], "wallet-scan": [1100, 413, 600], learn: [1100, 435, 600], pricing: [1100, 481, 600],
  connect: [732, 680, 360], "wallet-menu": [690, 510, 360],
};

/** One screenshot with a short explanation under it. */
function Shot({ src, alt, children }: { src: string; alt: string; children: ReactNode }) {
  const [w, h, maxWidth] = SIZES[src];
  return (
    <figure className="shot" style={{ maxWidth }}>
      <Image src={`/how-to/${src}.webp`} alt={alt} width={w} height={h} sizes={`(max-width: 700px) 100vw, ${maxWidth}px`} style={{ height: "auto", maxWidth }} />
      <figcaption>{children}</figcaption>
    </figure>
  );
}

const SIGN_MESSAGE = `www.gumshoe-app.fun wants you to sign in with your Solana account:
7xKX…gAsU   (your wallet address)

Sign in to Gumshoe. This only proves you own this wallet. It does not send a transaction and costs nothing.

URI: https://www.gumshoe-app.fun
Version: 1
Nonce: 3f9c…a41e   (a random one-time code)
Issued At: 2026-12-09T10:00:00.000Z
Expiration Time: 2026-12-09T10:10:00.000Z`;

const sections: ArticleSection[] = [
  {
    id: "what",
    title: "What Gumshoe does",
    body: [
      "Think of Gumshoe as a detective for crypto tokens. Before you buy a token, you give Gumshoe its name or address. Gumshoe looks at it for you and tells you, in plain words, if it looks risky.",
      "You get a score from 0 to 100. A low score means danger. A high score means it looks OK. Under the score you see the reasons, one short sentence each, so you know why.",
      <Shot key="home" src="home" alt="The Gumshoe home page with the big search box">
        The home page. The big box in the middle is where you start. Everything on this page is free, and you do not need a wallet to look around.
      </Shot>,
      <p key="nw" className="notice">
        <b>Good to know:</b> you can run {GUEST_FREE_PER_DAY} risk checks every day without a wallet. With a connected wallet you get {FREE_PER_DAY} a day. Gumshoe never
        asks for money to look around.
      </p>,
    ],
  },
  {
    id: "find",
    title: "Step 1: Find a token",
    body: [
      "Every token on Solana has an address. It is a long line of letters and numbers, like a house address for the token. For example, the BONK token lives at:",
      <p key="addr" className="sign-msg">
        {EXAMPLE}
      </p>,
      "You can find a token's address on the project's website, in its post on X, on Solscan, or in your wallet app (tap the token, then copy the address).",
      <ol key="steps" className="howto-steps">
        <li>Click the big search box on the home page.</li>
        <li>Paste the address. Or simply type the token&apos;s short name, called a ticker, for example BONK.</li>
        <li>Press Check (or the Enter key).</li>
      </ol>,
      <Shot key="search" src="search" alt="The search box with BONK typed in">
        Type a ticker like <b>BONK</b> or paste a full address, then press <b>Check</b>.
      </Shot>,
      "Tip: an address is the safest way. Copycat tokens can use the same name as a famous token, but they can never have the same address. If Gumshoe finds more than one token with that name, it shows you a list, so you can pick the right one.",
    ],
  },
  {
    id: "token-page",
    title: "Step 2: The token page",
    body: [
      "Now you are on the token's own page. At the top you see its name, its price right now, and how much the price moved today. Below that is a chart: the line shows the price over time.",
      <Shot key="top" src="token-top" alt="Top of the token page with name, price and chart">
        The token page, here for Jupiter (JUP). Name and price at the top left, the price chart on the right, and the risk check box waiting for you. Looking at this page is always free.
      </Shot>,
      [
        "Market cap: how much all the tokens together are worth.",
        "Volume: how much money people traded in the last 24 hours.",
        "Pools: the places where people buy and sell the token. More money in the pools makes it easier to sell.",
      ],
    ],
  },
  {
    id: "run",
    title: "Step 3: Run the risk check",
    body: [
      "On the token page you find a box called Gumshoe risk check. Press the yellow button Run Gumshoe risk check.",
      <Shot key="run" src="run-check" alt="The Run Gumshoe risk check button with a note about free checks">
        The note under the button tells you how many free checks you have left today. Without a wallet you have {GUEST_FREE_PER_DAY} a day.
      </Shot>,
      [
        `Without a wallet: ${GUEST_FREE_PER_DAY} free checks every day.`,
        `With a connected wallet: ${FREE_PER_DAY} free checks every day.`,
        "Opening a token you already checked today again is free. It does not use a check.",
        "Free checks come back every day.",
      ],
    ],
  },
  {
    id: "score",
    title: "Step 4: Read the score",
    body: [
      "After a few seconds the result appears. The big round meter shows the score from 0 to 100, and a word tells you the level:",
      [
        "HIGH RISK (0 to 39): be very careful. Many things look dangerous.",
        "CAUTION (40 to 69): some things look fine, some do not. Read the reasons.",
        "LOOKS OK (70 to 100): nothing big looks wrong. It is still not a promise that the price will go up.",
      ],
      <Shot key="score" src="score" alt="The score meter with the risk level and the reasons">
        The score and the reasons. Each reason has a colored dot: <b>red</b> means bad, <b>yellow</b> means be careful, <b>green</b> means good, and <b>grey</b> means
        Gumshoe could not find out.
      </Shot>,
      "Read the reasons, not only the number. They are short and in plain English on purpose.",
    ],
  },
  {
    id: "four",
    title: "Step 5: The four big questions",
    body: [
      "Under the score, Gumshoe answers four simple questions about the token:",
      [
        "Who holds it: do a few wallets own most of the tokens? If they sell, the price can crash.",
        "Can you sell: how much money is in the pools, and how much would a $500 sale push the price down?",
        "Creator powers: can the person who made the token still print new tokens or freeze your wallet?",
        "Real activity: in the last 24 hours, are real people trading, and are more people selling than buying?",
      ],
      <Shot key="signals" src="signals" alt="The four panels: who holds it, can you sell, creator powers and the last 24 hours">
        Each panel has its own colored dot, so you see at a glance which part is good and which part is risky.
      </Shot>,
    ],
  },
  {
    id: "funding",
    title: "Step 6: Who funded the wallets",
    body: [
      "Every wallet needs a little SOL to start. Gumshoe looks at where the biggest holders got their first SOL from. If many of them got it from the same wallet, they may all be one person pretending to be many people. That is a warning sign.",
      <Shot key="funding" src="funding" alt="The Who funded the wallets section with its verdict">
        On the free plan you see the answer as one of the reasons under the score (in Step 4 it says how many top holders could be traced). The list in this box stays blurred. On the paid plan it opens: every wallet, the shared funders and links to Solscan.
      </Shot>,
    ],
  },
  {
    id: "share",
    title: "Step 7: Share it with friends",
    body: [
      "Found a risky token? Warn your friends. Under the score you can post the check on X or copy a link to send anywhere.",
      <Shot key="share" src="share" alt="The share card with the token's score">
        The share card. It shows up when you post your link on X. Use <b>Share on X</b> or <b>Copy link</b> under the score (you can see both buttons in the picture in Step
        4). When a friend opens your shared link, they see the same check, even without a wallet.
      </Shot>,
    ],
  },
  {
    id: "more",
    title: "Other parts of the site",
    body: [
      "Gumshoe has more than the risk check. You find all of these in the menu at the top:",
      <Shot key="explore" src="explore" alt="The Explore table on the home page">
        <b>Explore</b> (home page): lists of Solana tokens that are trending, new or moving the most. Click any row to open that token.
      </Shot>,
      <Shot key="top100" src="top" alt="The Top 100 page">
        <b>Top 100</b>: the 100 biggest coins in the whole crypto market, with live prices from CoinGecko.
      </Shot>,
      <Shot key="terminal" src="terminal" alt="The Terminal page with live trading pairs">
        <b>Terminal</b>: live trading pairs, new pairs and the biggest gainers, for people who trade often.
      </Shot>,
      <Shot key="analysis" src="analysis" alt="The Analysis page">
        <b>Analysis</b>: the Trend Scanner and the Pump &amp; Dump detector. The free plan shows a preview, the paid plan shows everything.
      </Shot>,
      <Shot key="wallet" src="wallet-scan" alt="The Wallet scan page">
        <b>Wallet scan</b>: paste any Solana wallet to see what it holds, which tokens look risky and if it got scam airdrops. Your own wallet is included in the paid plan,
        any other wallet costs {WALLET_SCAN_COST} credits.
      </Shot>,
      <Shot key="learn" src="learn" alt="The Learn page">
        <b>Learn</b>: short, simple lessons about blockchain, Solana and wallets, in many languages. A great place to start if crypto is new to you.
      </Shot>,
    ],
  },
  {
    id: "plans",
    title: "The plans",
    body: [
      "You can use Gumshoe in three ways. Start with the first one, and move on only when you want more.",
      <div key="plans" className="howto-plans">
        <div>
          <h3>No wallet</h3>
          <p className="plan-tag">Free · nothing to set up</p>
          <ul>
            <li>{GUEST_FREE_PER_DAY} risk checks a day</li>
            <li>Explore, Top 100, Terminal, Learn and news</li>
            <li>Share links and cards</li>
          </ul>
        </div>
        <div>
          <h3>Free plan</h3>
          <p className="plan-tag">Free · connect a wallet</p>
          <ul>
            <li>{FREE_PER_DAY} risk checks a day</li>
            <li>Portfolio with live profit and loss</li>
            <li>Trend Scanner preview</li>
          </ul>
        </div>
        <div>
          <h3>Paid plan</h3>
          <p className="plan-tag">
            Buy any pack once · from {Math.min(...PACKS.map((p) => p.usdc))} USDC
          </p>
          <ul>
            <li>Credits for extra checks, they never expire</li>
            <li>Every wallet in Who funded the wallets</li>
            <li>Full analysis, wallet scans and Ask Gumshoe</li>
          </ul>
        </div>
      </div>,
      <Shot key="pricing" src="pricing" alt="The pricing page with the free plan and the check packs">
        The <Link href="/pricing">Pricing</Link> page shows every pack and a full table of what is free and what is paid.
      </Shot>,
      <p key="test" className="notice warn">
        <b>Test mode:</b> check packs are paid on Solana <b>devnet</b> with free test USDC, not real money. The next part explains what that means.
      </p>,
    ],
  },
  {
    id: "devnet",
    title: "Test mode: devnet and mainnet",
    body: [
      "Solana is not just one network. There are a few copies of it, and two of them matter here:",
      [
        "Mainnet: the real Solana. Real money, real tokens. When people say Solana, they mean mainnet.",
        "Devnet: a practice copy of Solana for builders. It works the same way, but the coins on it are free and worth nothing. It is like playing a shop game with toy money.",
      ],
      <h3 key="h-g">What runs where in Gumshoe</h3>,
      [
        "Risk checks: real mainnet data. The prices, holders, pools and scores you see are about the real tokens.",
        "Signing in: only a message, so it works the same on any network and never costs anything.",
        "Check packs: paid on devnet, with free test USDC. No real money is ever taken from you.",
      ],
      "Gumshoe is new, so payments run in test mode first. This way you can try the whole paid plan for free and see that it works. Real payments on mainnet come later, and this guide will say so when they do.",
      <h3 key="h-try">Want to try a check pack on devnet?</h3>,
      <ol key="dev" className="howto-steps">
        <li>Open your wallet settings and look for Developer settings or Network. Switch it to Devnet (some wallets call it Testnet mode).</li>
        <li>
          Get a little free test SOL for the network fee at{" "}
          <a href="https://faucet.solana.com" target="_blank" rel="noopener noreferrer">
            faucet.solana.com
          </a>
          .
        </li>
        <li>
          Get free test USDC at{" "}
          <a href="https://faucet.circle.com" target="_blank" rel="noopener noreferrer">
            faucet.circle.com
          </a>{" "}
          and choose Solana Devnet.
        </li>
        <li>On the <Link href="/pricing">Pricing</Link> page, pick a pack and approve the payment in your wallet. Your credits appear right away.</li>
        <li>When you are done, switch your wallet back to Mainnet to see your real tokens again.</li>
      </ol>,
      <p key="dev-safe" className="notice">
        <b>Remember:</b> devnet coins and mainnet coins never mix. Test USDC can never become real USDC, and you can never lose real money by paying on devnet. If someone
        offers to sell you devnet coins, it is a scam.
      </p>,
    ],
  },
  {
    id: "connect",
    title: "Ready? Connect your wallet",
    body: [
      <p key="intro">
        If you have read this far and want more free checks, you can connect a wallet. First, two words you need to know. A <b>blockchain</b> is a big public notebook that
        many computers keep together, so nobody can secretly change it. <Link href="/learn/blockchain">Read what a blockchain is</Link>. A <b>wallet</b> is an app that
        keeps the keys to your crypto, a bit like a key ring for your money on the blockchain. <Link href="/learn/wallets">Read what a wallet is</Link>.
      </p>,
      <h3 key="h-before">Before you start</h3>,
      <ol key="s0" className="howto-steps">
        <li>
          Install a Solana wallet, for example Phantom, Solflare or Backpack. Get it only from its official website or app store. The{" "}
          <Link href="/learn/wallets">wallets lesson</Link> has the links.
        </li>
        <li>When the wallet shows you a secret recovery phrase (12 or 24 words), write it on paper and keep it safe. This phrase is the master key to your wallet.</li>
      </ol>,
      <p key="never" className="notice warn">
        <b>Never share your recovery phrase.</b> Not with Gumshoe, not with support, not with anyone. Gumshoe will never ask for it. Anyone who asks for it is trying to
        steal from you.
      </p>,
      <h3 key="h-steps">Connecting, step by step</h3>,
      <ol key="s1" className="howto-steps">
        <li>Click Connect wallet at the top right of any page.</li>
        <li>A window opens with a list of wallets. Click the wallet you installed. If it says Install, that wallet is not in this browser yet.</li>
        <li>Your wallet app opens and asks if Gumshoe may see your wallet address. Click Connect. This only shares your public address, the same address anyone can see on the blockchain.</li>
        <li>Your wallet then asks you to sign a message. Read it, then click Sign (some wallets say Approve or Confirm).</li>
        <li>Done. The window closes and your short wallet address appears at the top right, with your free checks for today.</li>
      </ol>,
      <p key="phone" className="notice">
        <b>On a phone:</b> your wallet is an app, not part of the browser. In the Connect a wallet window, tap <b>Phantom</b> or <b>Solflare</b> (it says Open in
        app). Gumshoe opens inside the wallet app&apos;s own browser, and you connect and sign there. On Android you can also tap <b>Wallet app on this phone</b>{" "}
        to stay in your normal browser.
      </p>,
      <Shot key="connect" src="connect" alt="The Connect a wallet window with the list of wallets">
        The Connect a wallet window. Wallets you have installed can be clicked. A wallet that is not in your browser yet shows <b>Install</b>, which opens its official
        website.
      </Shot>,
      <h3 key="h-msg">What you sign, line by line</h3>,
      "This is the message your wallet shows you. Only the address, the code and the times change:",
      <pre key="msg" className="sign-msg">
        {SIGN_MESSAGE}
      </pre>,
      [
        "First line: which website is asking. Make sure it says www.gumshoe-app.fun. If it shows another name, do not sign.",
        "Your address: the wallet that is signing in.",
        "The sentence: what this is for. It only proves the wallet is yours. It sends nothing and costs nothing.",
        "Nonce: a random one-time code. It can be used only once, so nobody can copy your signature and use it again.",
        "Issued At and Expiration Time: the message is only valid for 10 minutes.",
      ],
      <h3 key="h-why">Why do you sign?</h3>,
      "Signing is like writing your signature on a piece of paper. It shows Gumshoe that you really own this wallet, without showing your secret key. Your secret key never leaves your wallet app.",
      [
        "It is not a payment. No money moves, and there is no network fee.",
        "It does not give Gumshoe any power over your wallet. Gumshoe cannot move, spend or freeze anything.",
        "Gumshoe keeps you signed in for 7 days with a small cookie. Then you simply sign again.",
      ],
      <p key="reject" className="notice warn">
        <b>Safety rule:</b> signing in is only a message. If your wallet ever shows a transaction that sends tokens or SOL when you only wanted to sign in, click Reject.
      </p>,
      <Shot key="menu" src="wallet-menu" alt="The wallet menu at the top right after signing in">
        After you sign in. Click your address at the top right to see your plan, your free checks left today, your Portfolio, and Sign out.
      </Shot>,
      "To sign out, click your address at the top right, then Sign out. You can also remove Gumshoe from the connected sites list inside your wallet app at any time.",
    ],
  },
  {
    id: "safe",
    title: "Stay safe",
    body: [
      [
        "Gumshoe helps you see risks. It is not financial advice, and a good score is not a promise.",
        "Only buy what you can afford to lose.",
        "Always check the token address, not only the name.",
        "Never share your recovery phrase, and never sign something you do not understand.",
      ],
      <p key="help">
        Still have a question? <Link href="/learn">Visit Learn</Link> or start with a token on the <Link href="/#explore">home page</Link>.
      </p>,
    ],
  },
];

export default function HowToUsePage() {
  return (
    <>
      <Header />
      <main className="container page">
        <Article
          eyebrow="Guide"
          title="How to use"
          accent="Gumshoe"
          lead="A step by step guide with pictures. Find a token, run the risk check, read the score, and when you are ready, connect a wallet safely."
          sections={sections}
        />
      </main>
      <Footer />
    </>
  );
}
