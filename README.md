# Gumshoe

**Check any Solana token in 5 seconds.**

- **Live app:** https://www.gumshoe-app.fun
- **Demo video:** https://x.com/PiximanOne/status/2130050964149117009
- **Hackathon:** Long Tail (CoinGecko API × Superteam), Consumer Apps track
- **Built:** started on 2 December 2026, during the hackathon. Everything in this repo was built from that date.

| Report in the app | Wallet sign-in (Mobile Wallet Adapter) | Paid with devnet USDC | Share card for X |
|---|---|---|---|
| ![Risk report](docs/screenshots/app-report.png) | ![Wallet authorize](docs/screenshots/app-mwa-authorize.png) | ![Credits added](docs/screenshots/app-paid.png) | ![Share card](docs/screenshots/share-card.png) |

Gumshoe gives anyone, including people new to crypto, a plain-English risk check for a Solana token: a score from 0 to 100, a level (HIGH RISK, CAUTION, LOOKS OK) and the reasons behind it, in short sentences. No charts to decode.

The check looks at who holds the supply, **who funded the largest wallets**, whether you can sell, what the creator can still do, and the last 24 hours of trading.

It works in three places:

- **Web app**: paste a token address or a ticker and get the full report.
- **Solana Blink**: the same check inside an X post. Type an address, press *Check token*, and the result appears in the post. Nothing to sign, no transaction.
- **Share card**: every result has an image card for X.

### Who funded the wallets

A chart only shows what happened. Gumshoe also looks at **who is behind the wallets**. For the 10 largest holders, and the first buyers of a pool that is less than a day old, it finds the wallet that sent each one its first SOL. When several holders got their first SOL from the same wallet, one person may control all of them. That is the classic setup behind a thin pool that suddenly moves, and the risk score drops.

- **For everyone:** the verdict is part of the risk check, in one sentence, for example *"7 of the top holders and first buyers got their first SOL from the same very busy wallet. Exchanges do that, but so do bot farms."*
- **Paid plan:** the full view. Every traced wallet, who funded it, how much SOL and when, groups that share a funder (A, B, C), brand-new wallets, and Solscan links to check it yourself.

![Who funded the wallets](docs/screenshots/app-funding.png)

More in the web app:

- **Wallet scan** (paid plan): every token in a wallet, what it is worth, a risk score for the biggest positions, and an **NFT check** that flags scam airdrops. Your own wallet is included, other wallets cost credits.
- **Track & trace** (`/trace`, free for everyone, no wallet needed): Gumshoe as a blockchain detective.
  - **Find who did it:** paste a project (a program or token address, or a vault with "scan as a project") and optionally the time of the attack. Gumshoe reads its transactions around that time and ranks the wallets behind them: flash loans, a net loss for the other accounts, new tokens minted, a big gain for the signer, repeated failed attempts, a wallet funded days before. Tested on Hylo at 22:16 UTC on 11 Dec 2026: the attacker wallet comes out first.
  - **Follow the money:** paste a wallet or a transaction. Every transfer, swap and bridge, followed wallet by wallet, and across bridges to Ethereum: Mayan's public order records, and Relay payouts matched by time. A **money map** draws the whole path and marks where the money sits now. Live tracking on Solana and Ethereum, evidence as JSON, an explorer link for every wallet and transaction.
  - **Address poisoning** (zero-value and fake-token transfers from look-alike addresses) is left out and counted.
  - **Known cases** list the attacker wallet named by a public source, so nobody has to guess it. Hylo exploit: 105,556 SOL through Relay plus 1,500 SOL through Relay and 1,111 SOL through Mayan, about 4,169 ETH on Ethereum, of which 2,741 ETH still sits in one wallet.
- **Watch** (`/watch`, free): Gumshoe watches Solana projects on its own.
  - A live list of about 200 Solana projects with their TVL (from DefiLlama) and its 1-hour and 1-day change. A sharp drop is reported at once.
  - Every minute it reads the new transactions of the watched projects and scores them the same way as the project scan. What it finds appears in a live feed with links to the wallet, the transaction and a scan.
  - Anyone can add a project by its program, token or vault address, and get Telegram alerts with their own rules: level of suspicion, a minimum amount, a daily report.
  - The clearest cases can be posted to Gumshoe's X account (off by default).
  - On the money map, new moves found by live tracking appear by themselves, on Solana and on Ethereum.

  <img src="docs/screenshots/app-watch.png" width="640" alt="Watch: live findings and the list of Solana projects with TVL, checks and Telegram alerts">
- **Terminal**: every Solana pair, with trending (5m, 1h, 6h, 24h), new pairs, top volume, gainers, losers and most traded lists, search, and a page per pair with the chart, buys and sells per period and a live trades feed.
- **Portfolio**: your holdings with live prices and profit or loss. Saved only in your browser.
- **Analysis** (paid plan, free preview): a **Trend Scanner** that scores the 40 most traded Solana tokens on 15m, 1H, 4H, 1D and 1W; **technical analysis on every token** (RSI, MACD, ADX, Supertrend, EMA 20/50, Bollinger, volume, support and resistance, pivots, Fibonacci) with a 0–10 setup confidence in plain English; and a **Pump & Dump** detector for the biggest moves of the last hour.
- **Explore**: top traded Solana tokens, tokenized stocks and ETFs, and perps markets.
- **Ask Gumshoe** (paid plan): a chat that answers questions about Solana tokens with live CoinGecko data.
- **How to use** (`/how-to-use`, linked in the header): a step-by-step guide with screenshots for people new to crypto: find a token, run the check, read the score, the plans, and how connecting and signing in with a wallet works and why it is safe.
- **Learn**: simple guides to crypto, blockchains, wallets and Solana, plus live news. The guides come in 13 languages (English, Serbian/Croatian, German, French, Spanish, Brazilian Portuguese, Simplified Chinese, Hungarian, Slovenian, Turkish, Vietnamese, Russian, Ukrainian), picked in a popup and remembered in a first-party cookie.

**Plans:** browsing is open to everyone: token pages, charts, Explore and the Terminal. **Without a wallet:** 3 risk checks a day, counted per visitor (by a hashed IP), under one shared daily cap for all visitors without a wallet. **Free plan** (connect a wallet): 5 risk checks a day (checking the same token again that day is free), the portfolio and previews of the analysis tools. **Paid plan** (buy a pack once, with USDC from your wallet, at a fixed price: Starter 5 USDC for 25 credits, Plus 15 USDC for 100 credits): full analysis, wallet scans and NFT checks unlock, and credits cover checks beyond the daily 5. Payments currently run on **Solana devnet** (test mode).

> Not financial advice. Gumshoe shows data and simple rules. It can be wrong. Always do your own research.

## Run it locally

Requirements: Node.js 26, and a CoinGecko API key (Analyst plan or above for all features; a free Demo key works for the basic check).

```bash
git clone https://github.com/PixiDigital/Gumshoe.git
cd Gumshoe
npm install
cp .env.example .env.local   # then fill in your own values
npm run dev
```

Only `COINGECKO_API_KEY` is needed to browse and see token data. Wallet sign-in also needs `GUMSHOE_SESSION_SECRET`. Payments need Upstash Redis and `GUMSHOE_TREASURY_DEVNET`, and that address needs a devnet USDC account: send it a little devnet USDC once (the faucet below opens the account).

To try sign-in and payment without a real wallet: use a devnet wallet (Phantom, Solflare or Backpack switched to devnet), free test USDC from https://faucet.circle.com (choose Solana Devnet) and a little test SOL for the network fee from https://faucet.solana.com.

Open http://localhost:3000.

Checks: `npm run typecheck`, `npm run lint`, `npm test` (unit tests for the risk score, sign-in, credits, wallet parsing, NFT check, portfolio math, payment verification and the technical indicators, including Wilder's RSI reference values), or all three with `npm run check`.

### Environment variables

| Name | What it is |
|---|---|
| `COINGECKO_API_KEY` | Your CoinGecko key. Used only on the server. Never sent to the browser. |
| `COINGECKO_API_TIER` | `pro` for paid or Analyst keys, `demo` for free Demo keys. |
| `NEXT_PUBLIC_SITE_URL` | The public URL of the app, used in share links and Blink metadata. |
| `AI_GATEWAY_API_KEY`, `GUMSHOE_AI_MODEL` | Ask Gumshoe chat through Vercel AI Gateway. |
| `GUMSHOE_SESSION_SECRET` | Signs wallet sign-in cookies. At least 32 random characters. Required in production for sign-in. |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Persistent store for free-check counters and credits. Payments stay off in production without it. |
| `SOLANA_RPC_URL` | Mainnet RPC for wallet scans and the wallet funding trace. A DAS-capable provider also enables the NFT check. |
| `SOLANA_DEVNET_RPC_URL` | Optional devnet RPC for payment verification. |
| `GUMSHOE_TREASURY_DEVNET` | Public devnet wallet address that receives check-pack payments in USDC (into its USDC token account). Empty switches payments off. |
| `RELAY_API_KEY` | Optional. Reads Relay bridge orders directly in Track & trace. Without it, Relay payouts are matched by time. |
| `CRON_SECRET` | At least 16 random characters. The Watch schedules send it, and `/api/watch/run` and `/api/watch/daily` refuse requests without it. |
| `WATCH_TX_PER_CHECK` | Optional. New transactions read per project on each Watch run (default 12). |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_BOT_USERNAME` | The Telegram bot that sends Watch alerts. Without them, alerts are off and the page says so. |
| `TELEGRAM_WEBHOOK_SECRET` | Random secret given to Telegram's `setWebhook`. `/api/telegram` refuses updates without it. |
| `X_API_KEY`, `X_API_SECRET`, `X_ACCESS_TOKEN`, `X_ACCESS_SECRET` | Optional. X app keys (Read and Write) for posting the clearest Watch findings. |
| `X_POST_ALERTS` | `on` turns X posts on (at most 8 a day). Off by default. |

## How CoinGecko API is used

All CoinGecko data is fetched on the server (`src/lib/coingecko/`), cached in memory for 30 seconds to 10 minutes, and never exposed with the key.

| What Gumshoe shows | CoinGecko endpoint |
|---|---|
| Price, market cap, FDV, 24h volume, total liquidity | `GET /onchain/networks/solana/tokens/{address}` |
| Mint and freeze authority, honeypot flag, holder count and distribution, website and socials | `GET /onchain/networks/solana/tokens/{address}/info` |
| Who holds it (largest wallets) | `GET /onchain/networks/solana/tokens/{address}/top_holders` |
| Where it trades, pool age, 24h buys and sells, liquidity per pool | `GET /onchain/networks/solana/tokens/{address}/pools` |
| Price charts from 1 minute to 1 month, line or candles | `GET /onchain/networks/solana/pools/{pool}/ohlcv/{minute,hour,day}` |
| Trend Scanner and token analysis (15m, 1H, 4H, 1D candles; 1W built from daily) | `GET /onchain/networks/solana/pools/{pool}/ohlcv/{minute,hour,day}` |
| Terminal lists: trending pairs | `GET /onchain/networks/solana/trending_pools?duration={5m,1h,6h,24h}` |
| Terminal lists: new, top volume, gainers, losers, most trades | `GET /onchain/pools/megafilter` |
| Terminal pair page and live trades | `GET /onchain/networks/solana/pools/{pool}`, `GET /onchain/networks/solana/pools/{pool}/trades` |
| Pump & Dump (biggest 1h moves up and down) | `GET /onchain/pools/megafilter?sort=h1_price_change_percentage_{desc,asc}` |
| Wallet scan and portfolio prices (up to 50 tokens per call) | `GET /onchain/networks/solana/tokens/multi/{addresses}` |
| Ticker search (`BONK` → token address) | `GET /onchain/search/pools` |
| Latest news for the token | `GET /news?coin_id=…` |
| Explore: Top traded and Top tokens on Solana | `GET /onchain/pools/megafilter` |
| Explore: tokenized stocks and ETFs | `GET /rwas/markets` |
| Stock and ETF detail, tokenized versions, chart | `GET /rwas/{id}`, `GET /rwas/{id}/market_chart` |
| Explore: perps markets, funding, open interest | `GET /derivatives` |
| Live news and guides (home, token pages, Learn) | `GET /news` |

The risk score (`src/lib/risk/score.ts`) is a small, readable rule set over this data:

| Factor | Effect on the score (starts at 100) |
|---|---|
| Honeypot flag | score capped at 15 |
| Creator can mint more | −25 |
| Creator can freeze wallets | −20 |
| Mint or freeze authority unknown | −10, and the score is capped at 69 |
| Top 10 wallets own >80% / >60% / >40% / >25% | −25 / −18 / −10 / −4 |
| Liquidity under $10K / $50K / $250K | −25 / −15 / −7 |
| First pool younger than 1 day / 7 days / 30 days | −15 / −8 / −3 |
| More than 65% / 55% of 24h trades are sells (min. 50 trades) | −10 / −4 |
| No trades in 24h | −10 |
| Almost no activity (24h volume under $1K or under 10 trades) / low (under $10K) | −20 / −8 |
| Price up 50%+ in 24h with no news this week | −5 |

0–39 = HIGH RISK, 40–69 = CAUTION, 70–100 = LOOKS OK. Every reason shown to the user is built from a real number. If a value is missing, Gumshoe says so instead of guessing. Liquidity-pool and burn wallets are left out of holder concentration when CoinGecko labels them.

## How Solana is used

- **Solana Actions and Blinks** (spec v2.4, `src/app/api/actions/`, `src/app/actions.json/`):
  - `GET /api/actions/check` returns the Blink with an input field.
  - `POST /api/actions/check?q=…` runs the check and returns a `post` response whose `links.next` is an inline action with the result: score, level, reasons and a share-card image. This is read-only: no transaction is built and nothing is signed.
  - `GET /api/actions/t/{address}` returns a Blink that already shows the result for one token. `actions.json` maps every report page (`/t/*`) to it, so a shared report link unfolds as a Blink.
  - "Full report" uses an `external-link` action.
- **Onchain token data**: mint authority, freeze authority, holders, pools and trades for Solana tokens (network `solana`), via CoinGecko's onchain API.
- **Sign in with a wallet** (`src/lib/auth/`): Wallet Standard connect (Jupiter, Phantom, Solflare, Backpack and others), then the wallet signs a one-time message with a server nonce. The server checks the ed25519 signature with `@solana/kit` and sets a signed, HttpOnly session cookie. No transaction, no fee. Nonces are single use.
- **Wallet scan** (`src/lib/solana/`, `src/lib/wallet.ts`): `getBalance` and `getTokenAccountsByOwner` for the Token and Token-2022 programs, priced with CoinGecko. With a DAS-capable RPC, `getAssetsByOwner` adds every NFT, including compressed NFTs, grouped by collection, with scam airdrops flagged.
- **Check packs paid in USDC on devnet** (`src/lib/payments/`): Solana Pay style, fixed prices in USDC. The server creates a one-time reference address (random bytes, no private key). The wallet sends an SPL Token `transferChecked` of devnet USDC to the treasury's USDC account, with that reference attached. The USDC mint is fixed in code, and the server derives the treasury's token account itself. It reads the transaction from devnet and credits the pack only if the payer signed it, the token is USDC with 6 decimals, the transfer went to the treasury's USDC account, the amount covers the price, the treasury's USDC balance really grew by it, and the reference matches. Each transaction is credited once. Before paying, the app checks that the wallet holds enough USDC and a little SOL for the fee.
- **Wallet funding trace** (`src/lib/funding.ts`, `src/lib/solana/funding-parse.ts`): standard RPC only. `getSignaturesForAddress` walks back to a wallet's first transactions (up to 2,000), `getTransaction` (jsonParsed) finds the System Program transfer or account creation that sent it its first SOL. Wallets that share a funder are grouped; a funder with 1,000+ transactions in three days is marked as a busy wallet (an exchange or a bot): a small group funded by one counts less, a group of five or more counts as a red flag. Every trace has a time budget, stops when the RPC rate-limits, and is cached in KV: a wallet's first funder never changes.
- **Track & trace** (`src/lib/trace/`): standard RPC only on Solana. `getSignaturesForAddress` and `getTransaction` (jsonParsed, version 1); each transaction is reduced to balance changes per owner (SOL and wrapped SOL as one asset, the fee added back), which tells transfers, swaps and bridge deposits apart. Recipients are followed hop by hop with a time budget; transaction summaries are cached in KV. A project scan pages back through a program's signatures to the chosen time and reads the transactions closest to it first. Bridges: Mayan's public explorer API gives the destination of each order; Relay needs an API key (`RELAY_API_KEY`, optional), otherwise its deposits are matched to Relay payouts by time. Ethereum and Optimism are read from Blockscout's public API (normal, internal and token transfers). Labels (`src/lib/trace/labels.ts`) are a small checked list with a source for each.
- **Watch** (`src/lib/watch/`): a Vercel Schedule calls `/api/watch/run` every minute (protected by `CRON_SECRET`). Each run checks the projects that waited longest, reads up to `WATCH_TX_PER_CHECK` new transactions per project (default 12) with `getSignaturesForAddress` and `getTransaction`, and scores them with `src/lib/trace/detect.ts`. Findings, watched projects and subscriptions are kept in KV. Telegram alerts go through a bot webhook (`/api/telegram`, checked by its secret header).
- **Mobile Wallet Adapter** (`src/components/wallet/RegisterMwa.tsx`): on Android, `@solana-mobile/wallet-standard-mobile` adds "Mobile Wallet Adapter" to the wallet list, so wallet apps on the phone (Seed Vault, Phantom, Solflare) can sign in and pay. The library loads on Android only. Tested on an Android emulator with the Solana Mobile Fake Wallet: authorize, sign-in message, and a devnet check-pack payment.
- **Coming to Seeker:** a Gumshoe app for the Solana dApp Store is being prepared for submission after the hackathon.
- Test any Blink without registration at `https://dial.to/?action=solana-action:<app url>/api/actions/check`.

## Project layout

```
src/app/                 pages, API routes, Blink routes, actions.json
src/lib/coingecko/       server-only CoinGecko client and endpoint helpers
src/lib/risk/            risk score (pure function) and unit tests
src/lib/report.ts        builds a full token report from CoinGecko data
src/lib/card.tsx         share-card images
src/lib/auth/            wallet sign-in (nonce, signature check, session cookie)
src/lib/solana/          read-only Solana RPC, wallet holdings, NFT check
src/lib/payments/        devnet check-pack payments and their verification
src/lib/meter.ts         free daily checks and credits
src/lib/ta/              technical indicators, trend scores, scanner and movers
src/lib/terminal.ts      Terminal pair lists, pair details and trades
src/lib/trace/           Track & trace: transaction summaries, project scan, scoring, bridges, labels
src/lib/watch/           Watch: project list, monitor, alert rules, Telegram and X
src/components/trace/    Track & trace views and the money map
src/components/watch/    Watch page: live feed, project list, alert form
src/components/wallet/   connect dialog, wallet menu, gates, pay buttons
vercel.json              Vercel Schedules for the Watch runs (every minute, daily report)
```

## Security

- The API key lives only in server environment variables. `.env*` files are git-ignored and never committed; the only one in the repo is `.env.example`, with names and no values.
- Public endpoints have a per-IP rate limit to protect the API quota.
- Sign-in asks the wallet to sign a readable message only. It cannot move funds. The only transaction Gumshoe ever asks for is a check-pack payment, which the user sees and approves in the wallet, and it currently runs on devnet.
- Gumshoe never sees or stores private keys or seed phrases, and never makes trades. "Trade with Jupiter" is a plain link.
- State-changing endpoints check the request origin. Sessions are HMAC-signed HttpOnly cookies. Without a wallet, 3 free checks a day are counted per IP, and all such visitors share one daily cap, so rotating IPs (VPNs) cannot run up unlimited checks. With a wallet, free checks are limited per wallet and per IP. IP addresses are stored only as salted hashes. Plan and credit checks run on the server.
- Watch: the schedule endpoints need `CRON_SECRET` and the Telegram webhook needs its secret header, both compared in constant time. Telegram links are one-time codes that expire after an hour, and only private chats can subscribe. Adding a project and subscribing are rate-limited per IP and check the origin; exchange addresses are refused. Every alert says it is a signal to check, not proof.
- The Blink stays free on every plan on purpose (it shows a summary and links to the full report), with its own rate limit. Ask Gumshoe needs the paid plan, checked on the server.

## Data attribution

Data provided by [CoinGecko](https://www.coingecko.com). On-chain data powered by the CoinGecko API (GeckoTerminal).

## Legal

[Terms of Use](https://www.gumshoe-app.fun/terms) · [Privacy Policy](https://www.gumshoe-app.fun/privacy) · Support: contact@pixidigital.io
