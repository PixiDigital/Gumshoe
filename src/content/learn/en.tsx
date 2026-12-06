import type { LearnText } from "./types";

/** Learn pages in English. Original text. */
export const en: LearnText = {
  ui: {
    onThisPage: "On this page",
    language: "Language",
    popupTitle: "Choose your language",
    popupText: "Read the Learn pages in your own language. You can change it at any time.",
    englishArticles: "Articles from other sites are in English.",
    checkToken: "Check a token",
    learnSolana: "Learn about Solana",
    walletsGuide: "Wallets guide",
  },
  index: {
    metaTitle: "Learn crypto",
    metaDescription: "Crypto basics in plain words, plus live guides.",
    title: "Learn crypto,",
    accent: "the simple way.",
    lead: "Eight short lessons that explain what Gumshoe checks and why it matters. Then keep learning with live guides.",
    lessons: [
      { title: "What is a token?", text: "A token is a digital asset that lives on a blockchain. Anyone can create one in minutes, which is why there are millions of them and why many are worthless or scams." },
      { title: "What is a wallet?", text: "A wallet holds the keys that control your tokens. Whoever has your seed phrase owns your money. Never type it into a website and never share it with anyone, including support staff." },
      { title: "Market cap and price", text: "A low price does not mean a token is cheap. What matters is the market cap: price times supply. A $0.0001 token with a trillion tokens is worth $100 million." },
      { title: "Liquidity: can you sell?", text: "Tokens trade in pools of money. If the pool is small, even a small sale moves the price a lot, and you may get much less than the chart shows." },
      { title: "Holders: who owns it?", text: "If a few wallets own most of the supply, they can sell at any moment and crash the price. Spread-out ownership is usually healthier." },
      { title: "Creator powers", text: "On Solana, a token's creator can keep the power to print more tokens (mint authority) or freeze wallets (freeze authority). Both should normally be switched off." },
      { title: "Rug pulls and honeypots", text: "A rug pull is when the creators drain the pool or dump their tokens. A honeypot lets you buy but blocks you from selling. Gumshoe checks the signs of both." },
      { title: "How to stay safe", text: "Check the token address, not just the ticker. Only risk money you can lose. Be careful with tokens that pump hard with no news. If something sounds too good to be true, it is." },
    ],
    askQuestion: "Explain how to spot a rug pull, in simple words",
    guides: "Guides",
    guidesUnavailable: "Guides are not available right now.",
    noGuides: "No guides right now.",
  },
  blockchain: {
    metaTitle: "Learn blockchain",
    metaDescription: "What a blockchain is, how it works and what it is used for, explained step by step.",
    eyebrow: "Learn · Blockchain",
    title: "How blockchains work,",
    accent: "from zero.",
    lead: "Everything you need to understand blockchains: blocks and hashes, nodes and consensus, keys and wallets, tokens, DeFi, and the risks. No jargon without an explanation.",
    next: "Next: Learn about Solana",
    askQuestion: "Explain how a blockchain works in very simple words",
    sections: [
      {
        id: "what-is",
        title: "What is a blockchain?",
        body: [
          "A blockchain is a shared record book that thousands of computers keep at the same time. Instead of one bank or company holding the official list of who owns what, every participant holds a copy, and they all agree on what the next page says.",
          "The record book is split into pages called blocks. Each block holds a batch of transactions, like “Alice sent 2 coins to Bob”. When a block is full and approved, it is attached to the end of the chain of earlier blocks. That is where the name comes from: a chain of blocks.",
          "Two things make this useful. First, nobody can quietly change old pages, because every copy would disagree. Second, nobody needs permission to read the book or to write a valid transaction into it. That is why people call blockchains “trustless”: you trust math and a crowd of independent computers instead of one company.",
        ],
      },
      {
        id: "why",
        title: "Why blockchains exist",
        body: [
          "Before blockchains, digital money had a basic problem: a file can be copied. If money is just a file, what stops someone from spending the same coin twice? Banks solve this by keeping a central ledger. Blockchains solve it without a central owner.",
          [
            "Double spending: every node checks that a coin has not already been spent before accepting a transaction.",
            "No single point of control: no company can freeze the whole system, change the rules alone or shut it down.",
            "Open access: anyone with an internet connection can hold and send assets, at any hour, across any border.",
            "Transparency: every transaction is public and can be checked by anyone with a block explorer.",
          ],
          "The first working example was Bitcoin, published in 2008 by the pseudonymous Satoshi Nakamoto and launched in January 2009. Since then, thousands of blockchains have appeared, each with different trade-offs.",
        ],
      },
      {
        id: "blocks",
        title: "Blocks, hashes and the chain",
        body: [
          "Each block contains three main things: a list of transactions, a timestamp, and a fingerprint of the previous block. That fingerprint is called a hash.",
          "A hash function turns any data into a short fixed-length string, like a fingerprint. Change even one letter of the input and the fingerprint changes completely. It is also one-way: you cannot rebuild the data from the fingerprint.",
          "Because every block includes the hash of the block before it, the blocks are locked together. If someone edits an old transaction, that block’s hash changes, which breaks the link to the next block, and the next, all the way to the end. Every honest node would instantly see that this copy does not match.",
          <div className="callout" key="c1">
            Think of it like a stack of sealed envelopes where every envelope also contains a photo of the seal on the previous one. Open one, and every photo after it stops matching.
          </div>,
        ],
      },
      {
        id: "nodes",
        title: "Nodes and decentralization",
        body: [
          "A node is any computer that runs the blockchain software and keeps a copy of the ledger. Nodes pass new transactions and blocks to each other, check that everything follows the rules, and reject anything that does not.",
          [
            "Full nodes: keep the complete history and verify every rule themselves.",
            "Validators or miners: special nodes that also propose and approve new blocks, and earn rewards for it.",
            "Light clients: phones and wallets that check only what they need and rely on full nodes for the rest.",
          ],
          "Decentralization means control is spread across many independent operators in many countries. The more independent nodes there are, the harder it is for any single government, company or attacker to censor transactions or rewrite history.",
        ],
      },
      {
        id: "consensus",
        title: "Consensus: how everyone agrees",
        body: [
          "With thousands of copies, the network needs a way to agree on which block comes next. That method is called a consensus mechanism. It has to work even if some participants are offline or dishonest.",
          <h3 key="h-pow">Proof of Work</h3>,
          "Used by Bitcoin. Miners race to solve a hard math puzzle by trying trillions of guesses. The winner adds the next block and earns new coins. Cheating would require more computing power than the rest of the network combined, which is extremely expensive. The downside is high energy use and slower blocks (about every 10 minutes on Bitcoin).",
          <h3 key="h-pos">Proof of Stake</h3>,
          "Used by Ethereum, Solana and most newer chains. Validators lock up (stake) coins as a security deposit. The network picks validators to propose and vote on blocks, weighted by stake. Validators who cheat can lose part of their stake, which is called slashing. Proof of Stake uses far less energy and allows faster blocks.",
          <h3 key="h-poh">Proof of History (Solana)</h3>,
          "Solana adds a cryptographic clock on top of Proof of Stake. A running sequence of hashes proves that time has passed between events, so validators agree on the order of transactions without long back-and-forth messaging. This is a big part of why Solana can confirm transactions in well under a second.",
          "Finality is the moment a transaction can no longer be reversed. Different chains reach finality at different speeds, from under a second to around an hour.",
        ],
      },
      {
        id: "keys",
        title: "Keys, addresses and signatures",
        body: [
          "Ownership on a blockchain is proven with cryptography, not with names or passwords. Every account has a pair of keys.",
          [
            "Private key: a secret number that controls the account. Whoever has it can move everything inside.",
            "Public key: derived from the private key and safe to share. On Solana, your public key is your address.",
            "Seed phrase: 12 or 24 ordinary words that can regenerate your private keys. It is the master backup of your wallet.",
            "Signature: when you send a transaction, your wallet signs it with your private key. Anyone can verify the signature with your public key, but nobody can forge it.",
          ],
          <div className="callout warn" key="c2">
            Nobody can reset a lost seed phrase, and nobody legitimate will ever ask for it. A website, support agent or “airdrop” that asks for your seed phrase is a scam, every time.
          </div>,
        ],
      },
      {
        id: "transactions",
        title: "Transactions and fees",
        body: [
          "A transaction is a signed instruction, like “send 1 SOL from this address to that one” or “swap 10 USDC for BONK in this pool”. Your wallet builds it, you approve it, and it is broadcast to the network.",
          [
            "Fees: you pay a small fee to the validators who process your transaction. On Ethereum this is called gas and can cost dollars; on Solana it is usually a fraction of a cent.",
            "Priority fees: you can add a small tip so validators include your transaction faster when the network is busy.",
            "Confirmation: once your transaction is in a block and the network agrees on it, it is confirmed. After finality it cannot be undone.",
            "No refunds: there is no bank to call. Sending to the wrong address usually means the money is gone.",
          ],
          "Every transaction is public. A block explorer (like Solscan for Solana or Etherscan for Ethereum) lets you look up any address, transaction or token.",
        ],
      },
      {
        id: "smart-contracts",
        title: "Smart contracts and programs",
        body: [
          "A smart contract is a program that lives on the blockchain and runs exactly as written. Solana calls them programs. Once deployed, they follow their code automatically: if this happens, do that.",
          "Smart contracts power almost everything beyond simple payments: exchanges, lending, tokens, NFTs, games. Because the code is public, anyone can inspect what it does.",
          [
            "Upgradeable vs immutable: some contracts can be changed by their owners, others are locked forever. Both have risks.",
            "Bugs are permanent: a mistake in a contract can be exploited, and hacks have drained billions of dollars over the years.",
            "Audits help but do not guarantee safety.",
          ],
        ],
      },
      {
        id: "tokens",
        title: "Coins, tokens and NFTs",
        body: [
          "A coin is the native currency of a blockchain: BTC on Bitcoin, ETH on Ethereum, SOL on Solana. It pays fees and secures the network.",
          "A token is an asset created on top of a blockchain by a program. Anyone can create one in minutes, which is why there are millions of them.",
          [
            "Stablecoins: tokens designed to stay at $1, such as USDC and USDT, usually backed by cash and bonds.",
            "Utility and governance tokens: give access to a product or a vote in a project’s decisions.",
            "Memecoins: tokens driven mostly by community and hype, with no product behind them. Most go to zero.",
            "Tokenized assets: tokens that track stocks, ETFs or gold, held by an issuer.",
            "NFTs: non-fungible tokens, where each one is unique, used for art, collectibles, tickets or in-game items.",
          ],
          "On Solana, each token has a mint address and a creator who may keep special powers: printing more tokens (mint authority) or freezing wallets (freeze authority). Gumshoe checks both for you.",
        ],
      },
      {
        id: "wallets",
        title: "Wallets and custody",
        body: [
          "A wallet does not actually store coins. The coins live on the blockchain. The wallet stores your keys and lets you sign transactions.",
          [
            "Self-custody (non-custodial): you hold the keys. Full control, full responsibility. Examples are Phantom, Solflare and Backpack.",
            "Custodial: an exchange holds the keys for you. Easier, but you depend on that company staying honest and solvent.",
            "Hot wallets: apps and browser extensions connected to the internet. Convenient for daily use.",
            "Hardware wallets: small devices that keep keys offline. Best for larger amounts.",
          ],
          "See the Wallets guide for how to choose one and stay safe.",
        ],
      },
      {
        id: "defi",
        title: "DeFi: exchanges, pools and lending",
        body: [
          "DeFi (decentralized finance) recreates financial services with smart contracts instead of banks.",
          [
            "Decentralized exchanges (DEXs): trade tokens directly from your wallet. On Solana these include Raydium, Orca and Meteora, with Jupiter routing trades across them for the best price.",
            "Liquidity pools: instead of buyers and sellers matching orders, people deposit pairs of tokens into a pool, and traders swap against it. The bigger the pool, the less each trade moves the price.",
            "Slippage and price impact: in small pools, your own trade pushes the price against you. That is why Gumshoe shows how much a $500 sale would move the price.",
            "Lending: deposit tokens to earn interest, or borrow against collateral. If your collateral falls in value, it can be sold automatically (liquidated).",
            "Staking: lock coins to help secure a Proof of Stake network and earn rewards.",
            "Perpetual futures (perps): leveraged bets on price without owning the asset. Fast gains, faster losses.",
          ],
        ],
      },
      {
        id: "oracles-bridges",
        title: "Oracles, bridges and layers",
        body: [
          [
            "Oracles: blockchains cannot see the outside world on their own. Oracles bring in data such as prices, so contracts can react to them.",
            "Bridges: move assets between blockchains, usually by locking tokens on one chain and issuing a copy on another. Bridges have been a frequent target of large hacks.",
            "Layer 1: a base blockchain such as Bitcoin, Ethereum or Solana.",
            "Layer 2: networks built on top of a Layer 1 to make transactions cheaper and faster, then settle back to the base chain. Common on Ethereum.",
          ],
          "Solana takes a different approach: it aims to be fast and cheap on the base layer itself, so most apps run directly on Layer 1.",
        ],
      },
      {
        id: "trilemma",
        title: "The trade-offs: speed, security, decentralization",
        body: [
          "Blockchain designers often talk about a trilemma: it is hard to maximize security, decentralization and scalability at the same time. Every chain picks a balance.",
          [
            "Bitcoin: prioritizes security and decentralization; slower and limited in what it can do.",
            "Ethereum: very secure and decentralized; scales through Layer 2 networks.",
            "Solana: prioritizes speed and low cost on one layer; needs stronger hardware to run a validator.",
          ],
          "None of these is simply “best”. They are built for different jobs.",
        ],
      },
      {
        id: "risks",
        title: "Risks and scams to know",
        body: [
          [
            "Rug pulls: creators drain the liquidity pool or dump their tokens on buyers.",
            "Honeypots: tokens that let you buy but block selling.",
            "Copycat tokens: fakes that use the same name and ticker as a real project. Always check the mint address.",
            "Phishing: fake sites and messages that trick you into signing a harmful transaction or revealing your seed phrase.",
            "Wallet drainers: malicious transactions that look harmless but give away control of your tokens. Read what you sign.",
            "Pump and dump: coordinated buying to raise the price, then selling to latecomers.",
            "Smart contract bugs and hacks.",
            "Volatility: prices can fall 50% or more in a day, especially for small tokens.",
          ],
          <div className="callout" key="c3">
            Simple rules: check before you buy, never share your seed phrase, test with a small amount first, and never invest money you cannot afford to lose.
          </div>,
        ],
      },
      {
        id: "glossary",
        title: "Glossary",
        body: [
          [
            "Address: the public identifier of an account, like an account number.",
            "Airdrop: free tokens sent to wallets, often for marketing. Also a common scam lure.",
            "Block explorer: a website to look up transactions and addresses.",
            "DEX: decentralized exchange.",
            "FDV: fully diluted valuation, the value if every possible token existed.",
            "Gas: transaction fee, especially on Ethereum.",
            "Liquidity: how much money is available to trade a token without moving the price.",
            "Market cap: price times circulating supply.",
            "Mint: create new tokens; also the address that defines a Solana token.",
            "Rug pull: a scam where creators take the money and run.",
            "Seed phrase: the words that back up your wallet keys.",
            "Slippage: the difference between the expected and actual price of a trade.",
            "Stablecoin: a token designed to keep a stable value, usually $1.",
            "Validator: a node that helps produce and confirm blocks.",
          ],
        ],
      },
    ],
  },
  solana: {
    metaTitle: "Learn about Solana",
    metaDescription: "A 10-part beginner series on Solana with live SOL data, guides and news.",
    eyebrow: "Learn · Solana · 10-part series",
    title: "Learn about",
    accent: "Solana.",
    lead: "Ten short lessons that take you from zero to confident on Solana: wallets, fees, staking, tokens, DeFi, apps and staying safe. Live SOL numbers.",
    links: { whatIs: "Read: What is Solana?", wallets: "Read: Wallets guide", tokens: "Check a token", safety: "Read: Risks and scams" },
    stats: { aria: "SOL live market data", price: "SOL price", days7: "7 days", marketCap: "Market cap", rank: "Rank", volume: "Volume 24h", ath: "All-time high", h24: "24h" },
    explore: "Explore Solana tokens",
    perps: "SOL perps",
    askQuestion: "Explain Solana to a beginner and what to watch out for",
    guides: "Solana guides",
    news: "Solana news",
    guidesUnavailable: "Guides are not available right now.",
    noGuides: "No guides right now.",
    newsUnavailable: "News is not available right now.",
    noNews: "No Solana news right now.",
    official: "Official resources:",
    sections: [
      {
        id: "what-is-solana",
        title: "What is Solana?",
        body: [
          "Solana is a public blockchain built to be fast and cheap enough for everyday use. Payments, trading, games and apps run on it, and transactions usually confirm in under a second for a fraction of a cent.",
          "Its main network has been running since 2020. Instead of moving activity to extra layers, Solana tries to handle everything on its base layer, which keeps apps simple and fees low.",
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
    ],
  },
  whatIs: {
    metaTitle: "What is Solana?",
    metaDescription: "What Solana is, how it works, what SOL is used for and how it compares to other blockchains.",
    eyebrow: "Learn · Solana",
    title: "What is",
    accent: "Solana?",
    lead: "A fast, low-cost public blockchain for payments, trading, apps and games. Here is how it works and why people use it.",
    fullSeries: "The full Solana series",
    getWallet: "Get a wallet",
    askQuestion: "What should a beginner know before using Solana?",
    officialBefore: "Want the official version? Read",
    officialLink: "What is Solana on solana.com",
    sections: [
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
    ],
  },
  wallets: {
    metaTitle: "Solana wallets",
    metaDescription: "What a wallet is, the types of Solana wallets, and how to choose and use one safely.",
    eyebrow: "Learn · Wallets",
    title: "Solana wallets,",
    accent: "explained.",
    lead: "A wallet is how you hold, send and use crypto on Solana. Here is what wallets do, the different types, how to pick one and how to keep it safe.",
    noteBefore: "Listed for information only, not an endorsement. For the full directory of Solana wallets, see",
    cards: [
      { kind: "Mobile · Browser extension", text: "The most widely used Solana wallet. Simple, with swaps, staking and NFTs built in." },
      { kind: "Mobile · Browser extension · Hardware support", text: "A Solana-native wallet with strong staking features and support for hardware wallets." },
      { kind: "Mobile · Browser extension", text: "A wallet with a built-in exchange option and support for several blockchains." },
      { kind: "Hardware", text: "A hardware device that keeps your keys offline. Pairs with Phantom or Solflare." },
    ],
    sections: [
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
    ],
  },
};
