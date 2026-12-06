import type { ArticleSection } from "@/components/Article";

/** "Learn blockchain": a complete beginner-to-intermediate guide. Original text. */
export const BLOCKCHAIN_SECTIONS: ArticleSection[] = [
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
];
