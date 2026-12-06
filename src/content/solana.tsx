import type { ArticleSection } from "@/components/Article";

/** "Learn about Solana": a 10-part beginner series. Original text. */
export const SOLANA_SERIES: ArticleSection[] = [
  {
    id: "what-is-solana",
    title: "What is Solana?",
    body: [
      "Solana is a public blockchain built to be fast and cheap enough for everyday use. Payments, trading, games and apps run on it, and transactions usually confirm in under a second for a fraction of a cent.",
      "Its main network has been running since 2020. Instead of moving activity to extra layers, Solana tries to handle everything on its base layer, which keeps apps simple and fees low.",
      "Read the full explainer on the What is Solana page.",
    ],
  },
  {
    id: "wallet",
    title: "What is a wallet?",
    body: [
      "A wallet is the app that holds your keys and lets you approve transactions. Your SOL and tokens live on the blockchain; the wallet proves they are yours.",
      [
        "Your address: public, safe to share, used to receive funds.",
        "Your seed phrase: secret, never share it, it controls everything.",
        "Approving a transaction: always read what the wallet shows before you confirm.",
      ],
      "See the Wallets guide for types of wallets and how to pick one.",
    ],
  },
  {
    id: "fees",
    title: "Understanding transaction fees",
    body: [
      "Every Solana transaction pays a small base fee, normally far less than one cent. A little SOL covers hundreds or thousands of transactions.",
      [
        "Base fee: a tiny fixed fee per signature.",
        "Priority fee: an optional tip that helps your transaction get in faster when the network is busy.",
        "Rent: a small refundable SOL deposit that keeps a new account (like a token account) open on the network.",
      ],
      "Keep a small amount of SOL in your wallet at all times. Without it, you cannot move your other tokens.",
    ],
  },
  {
    id: "send-receive",
    title: "Sending and receiving SOL",
    body: [
      "To receive, share your wallet address or its QR code. To send, paste the recipient’s address, enter an amount and approve.",
      [
        "Double-check the first and last characters of the address.",
        "Send a small test amount first when paying someone new.",
        "Exchanges sometimes need a memo or only support certain networks. Read their deposit page carefully.",
        "Transfers cannot be reversed.",
      ],
    ],
  },
  {
    id: "staking",
    title: "What is staking?",
    body: [
      "Solana uses Proof of Stake. Validators run the network, and SOL holders can delegate (stake) SOL to them. In return, stakers earn rewards from network inflation and fees.",
      [
        "Native staking: delegate SOL to a validator directly from your wallet. Your SOL stays yours, but unstaking takes about an epoch (roughly two days).",
        "Liquid staking: deposit SOL and receive a token (an LST) that keeps earning while you can still trade or use it.",
        "Pick validators with good uptime and fair commission, and spread stake to support decentralization.",
      ],
    ],
  },
  {
    id: "tokens",
    title: "Introduction to Solana tokens",
    body: [
      "Tokens on Solana are created with the Token Program (or the newer Token Extensions program). Each token has a mint address that identifies it.",
      [
        "Mint address: the real identity of a token. Tickers like BONK can be copied, mint addresses cannot.",
        "Mint authority: if still active, the creator can print more tokens.",
        "Freeze authority: if still active, the creator can freeze any holder’s tokens.",
        "Token Extensions: optional features like transfer fees or confidential balances. Some can be used against holders, so check them.",
      ],
      "Gumshoe reads these settings for you on every token report.",
    ],
  },
  {
    id: "nfts",
    title: "What are NFTs?",
    body: [
      "An NFT is a unique token. On Solana, NFTs are used for art, collectibles, event tickets, memberships and in-game items. Compressed NFTs make it possible to mint millions of them for very little.",
      "As with tokens, verify the collection before buying. Fake collections copy names and images.",
    ],
  },
  {
    id: "defi",
    title: "Introduction to DeFi on Solana",
    body: [
      [
        "Swaps: trade tokens through aggregators like Jupiter, which search pools on Raydium, Orca, Meteora and others.",
        "Liquidity pools: earn fees by depositing token pairs, but watch out for impermanent loss.",
        "Lending and borrowing: earn interest or borrow against your tokens; falling collateral can be liquidated.",
        "Perpetuals: leveraged trading. High risk.",
      ],
      "Fast blocks and low fees make Solana DeFi feel instant, which also makes it easy to act without thinking. Slow down before you sign.",
    ],
  },
  {
    id: "apps",
    title: "Exploring Solana apps",
    body: [
      "Beyond trading, Solana hosts payment apps, games, social apps, DePIN networks (real-world hardware like wireless and mapping networks) and mobile apps built for the Solana phone.",
      "Blinks let any of these actions appear as a link inside a social post, so you can act without leaving your feed. Gumshoe uses a Blink to check tokens right inside X.",
    ],
  },
  {
    id: "safety",
    title: "Staying safe on Solana",
    body: [
      [
        "Never share your seed phrase, with anyone, ever.",
        "Use the official website of every app; bookmark it instead of clicking links in messages.",
        "Read every transaction before approving. If a simple claim asks to approve many tokens, stop.",
        "Ignore unsolicited airdrops and NFTs in your wallet; interacting with them can be a trap.",
        "Check a token before you buy it: holders, liquidity, creator powers, activity.",
        "Use a hardware wallet for larger amounts.",
      ],
    ],
  },
];

/** Full "What is Solana" explainer. Original text. */
export const WHAT_IS_SOLANA: ArticleSection[] = [
  {
    id: "overview",
    title: "Solana in one minute",
    body: [
      "Solana is a public, permissionless blockchain. Anyone can use it, build on it or help run it. It is designed for high speed and low cost, so that everyday actions like paying a friend, trading a token or playing a game feel as quick as a normal app.",
      [
        "Speed: transactions usually confirm in well under a second.",
        "Cost: a typical fee is a tiny fraction of a cent.",
        "Scale: the network processes thousands of transactions per second.",
        "Global: works the same everywhere, 24/7, with no bank account needed.",
      ],
    ],
  },
  {
    id: "history",
    title: "Where Solana came from",
    body: [
      "Solana was first described in a 2017 whitepaper by Anatoly Yakovenko, who introduced the idea of Proof of History. The project grew into Solana Labs, and the main network launched in beta in March 2020. Today the Solana Foundation, a non-profit, supports the ecosystem, and many independent teams build on it.",
    ],
  },
  {
    id: "how-it-works",
    title: "How Solana works (simply)",
    body: [
      "Like other blockchains, Solana keeps a shared ledger that many computers agree on. What makes it different is how quickly they can agree.",
      [
        "Proof of History: a cryptographic clock that timestamps events, so validators know the order of transactions without long discussions.",
        "Proof of Stake: validators lock up SOL and vote on blocks. Dishonest behavior puts their stake at risk.",
        "Leader schedule: validators take turns producing blocks in short slots, known in advance, so transactions can be sent straight to the next leader.",
        "Parallel execution: transactions that touch different accounts run at the same time, using all the cores of modern hardware.",
      ],
      "The result is a network that confirms blocks every few hundred milliseconds.",
    ],
  },
  {
    id: "validators",
    title: "Validators and decentralization",
    body: [
      "Solana is run by more than a thousand independent validators in many countries. They produce blocks, verify each other’s work and earn rewards. Anyone can run one, though it requires capable hardware and a reliable connection.",
      "Stake is spread across validators by SOL holders who delegate to them. Spreading stake across many operators makes the network harder to censor or attack.",
    ],
  },
  {
    id: "sol",
    title: "What SOL is used for",
    body: [
      [
        "Paying transaction fees.",
        "Staking to help secure the network and earn rewards.",
        "Rent deposits that keep accounts open on the network.",
        "Trading and as a common currency inside Solana apps.",
      ],
    ],
  },
  {
    id: "what-you-can-do",
    title: "What you can do on Solana",
    body: [
      [
        "Send money worldwide in seconds, including stablecoins like USDC.",
        "Trade tokens on decentralized exchanges.",
        "Collect and trade NFTs.",
        "Play blockchain games.",
        "Earn yield by staking or lending.",
        "Join communities that use tokens for access or voting.",
      ],
    ],
  },
  {
    id: "concepts",
    title: "Key concepts",
    body: [
      [
        "Account: everything on Solana, including your wallet, a token balance or a program, is stored in accounts.",
        "Program: Solana’s name for a smart contract.",
        "Mint: the account that defines a token and its supply.",
        "Token account: holds your balance of one specific token.",
        "Epoch: a period of about two days after which staking rewards are paid.",
      ],
    ],
  },
  {
    id: "compare",
    title: "How Solana compares",
    body: [
      [
        "Bitcoin: the first and most secure blockchain, focused on being digital money. Slower and with limited programmability.",
        "Ethereum: the largest smart contract platform. Very decentralized, scales mostly through Layer 2 networks.",
        "Solana: a single fast layer with low fees, popular for trading, payments and consumer apps.",
      ],
    ],
  },
  {
    id: "faq",
    title: "Common questions",
    body: [
      [
        "Is Solana safe? The network itself is secured by many validators. Most losses come from scams, bad tokens and stolen seed phrases, not from the network.",
        "Do I need technical skills? No. A wallet app is enough to start.",
        "What if I send to the wrong address? Transactions cannot be reversed. Always double-check.",
        "Has Solana had problems? Yes. In its early years the network had several outages, and the teams have since worked on stability.",
      ],
    ],
  },
];

export interface WalletInfo {
  name: string;
  url: string;
  kind: string;
  text: string;
}

/** Well-known Solana wallets. Links go to their official sites. */
export const WALLETS: WalletInfo[] = [
  { name: "Phantom", url: "https://phantom.com", kind: "Mobile · Browser extension", text: "The most widely used Solana wallet. Simple, with swaps, staking and NFTs built in." },
  { name: "Solflare", url: "https://solflare.com", kind: "Mobile · Browser extension · Hardware support", text: "A Solana-native wallet with strong staking features and support for hardware wallets." },
  { name: "Backpack", url: "https://backpack.app", kind: "Mobile · Browser extension", text: "A wallet with a built-in exchange option and support for several blockchains." },
  { name: "Ledger", url: "https://www.ledger.com", kind: "Hardware", text: "A hardware device that keeps your keys offline. Pairs with Phantom or Solflare." },
];

export const WALLET_SECTIONS: ArticleSection[] = [
  {
    id: "what",
    title: "What a wallet does",
    body: [
      "A wallet is your login, your account and your signature in one. It holds the keys to your address, shows your balances and lets you approve transactions and connect to apps.",
      "Your funds are on the Solana blockchain, not inside the app. That is why you can restore the same wallet in another app with your seed phrase.",
    ],
  },
  {
    id: "types",
    title: "Types of wallets",
    body: [
      [
        "Mobile apps: easiest for daily use and payments.",
        "Browser extensions: for connecting to web apps on your computer.",
        "Hardware wallets: physical devices that keep keys offline. Best for savings.",
        "Exchange accounts (custodial): the exchange holds your keys. Convenient, but not your keys, not your coins.",
        "Smart and multisig wallets: need several approvals or add spending limits. Useful for teams and larger funds.",
      ],
    ],
  },
  {
    id: "custody",
    title: "Self-custody and recovery",
    body: [
      [
        "Seed phrase: the classic backup. Write it on paper, keep it offline, never photograph it.",
        "Social or email recovery: some wallets let trusted contacts or an email login help you recover. Easier, but you rely on the wallet’s system.",
        "MPC wallets: the key is split into parts held in different places, so no single part can move funds.",
      ],
      <div className="callout warn" key="w1">
        Anyone who has your seed phrase can empty your wallet. No real support team, airdrop or “wallet validation” will ever ask for it.
      </div>,
    ],
  },
  {
    id: "choose",
    title: "How to choose a wallet",
    body: [
      [
        "Device: phone, computer or both.",
        "Security: hardware wallet support, open-source code, clear transaction previews.",
        "Features: swaps, staking, NFTs, Blinks support.",
        "Reputation: how long it has existed and how widely it is used.",
      ],
    ],
  },
  {
    id: "popular",
    title: "Popular Solana wallets",
    body: [
      "These are some of the most widely used options. Always download from the official site or your phone’s official app store.",
    ],
  },
  {
    id: "safety",
    title: "Wallet safety checklist",
    body: [
      [
        "Confirm you are on the wallet’s official website before downloading.",
        "Write down your seed phrase offline and store it somewhere safe.",
        "Test with a small amount before moving larger funds.",
        "Read every transaction before you approve it.",
        "Use a separate wallet for trying new apps and tokens.",
        "Disconnect from sites you no longer use.",
      ],
    ],
  },
];
