import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer, Header } from "@/components/Chrome";
import { CopyPill } from "@/components/CopyPill";
import { WalletGate } from "@/components/wallet/WalletGate";
import { currentWallet, visitorId } from "@/lib/auth/session";
import { MissingApiKeyError } from "@/lib/coingecko/http";
import { fmtPrice, fmtUsd } from "@/lib/format";
import { alreadyUnlocked, getCredits, isPaid } from "@/lib/meter";
import { WALLET_SCAN_COST } from "@/lib/pricing";
import { LEVEL_LABEL } from "@/lib/risk/score";
import { isSolanaAddress, shortAddress } from "@/lib/solana/address";
import { RpcError } from "@/lib/solana/rpc";
import type { NftSummary } from "@/lib/solana/nfts";
import { buildWalletScan, type WalletScan } from "@/lib/wallet";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ address: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { address } = await params;
  return { title: `Wallet ${shortAddress(address)}`, robots: { index: false } };
}

function fmtAmount(n: number): string {
  if (n === 0) return "0";
  if (n < 0.0001) return "<0.0001";
  return n.toLocaleString("en-US", { maximumFractionDigits: n < 1 ? 6 : n < 1000 ? 4 : 0 });
}

export default async function WalletPage({ params }: Params) {
  const { address } = await params;
  if (!isSolanaAddress(address)) notFound();

  const wallet = await currentWallet();
  const viewer = { wallet, ip: await visitorId() };
  const own = wallet === address;
  const paid = await isPaid(wallet);
  // Wallet scans are a paid-plan feature: your own wallet is included, other wallets cost credits.
  const unlocked = paid && (own || (await alreadyUnlocked(viewer, `wallet:${address}`)));

  let scan: WalletScan | null = null;
  let problem: string | null = null;
  if (unlocked) {
    try {
      scan = await buildWalletScan(address);
    } catch (err) {
      problem =
        err instanceof RpcError
          ? `${err.message} The scan needs a Solana RPC connection.`
          : err instanceof MissingApiKeyError
            ? "The data connection is not set up yet."
            : "We could not scan this wallet right now. Please try again in a minute.";
      if (!(err instanceof RpcError) && !(err instanceof MissingApiKeyError)) console.error("wallet scan failed", err instanceof Error ? err.message : err);
    }
  }

  return (
    <>
      <Header />
      <main className="container page stack">
        <div className="stack" style={{ gap: 8 }}>
          <p className="label">{own ? "Your wallet" : "Wallet scan"}</p>
          <h1 className="display" style={{ margin: 0, fontSize: "clamp(26px, 4vw, 40px)" }}>
            {own ? "Everything in your wallet" : "What this wallet holds"}
          </h1>
          <div className="actions" style={{ alignItems: "center" }}>
            <CopyPill value={address} label={shortAddress(address)} />
            <a className="pill" href={`https://solscan.io/account/${address}`} target="_blank" rel="noopener noreferrer">
              Solscan ↗
            </a>
          </div>
        </div>

        {!unlocked ? (
          <WalletGate address={address} signedIn={Boolean(wallet)} paid={paid} own={own} credits={wallet ? await getCredits(wallet) : 0} cost={WALLET_SCAN_COST} />
        ) : problem ? (
          <div className="notice warn" role="alert">
            {problem}
          </div>
        ) : scan ? (
          <ScanView scan={scan} own={own} />
        ) : null}

        <p className="muted tiny">
          Facts from the public Solana ledger and live market data. Holding a risky token does not make a wallet owner a scammer. Not financial advice.
        </p>
      </main>
      <Footer />
    </>
  );
}

function ScanView({ scan, own }: { scan: WalletScan; own: boolean }) {
  const priced = scan.rows.filter((r) => r.valueUsd !== null);
  const unpriced = scan.rows.filter((r) => r.valueUsd === null);
  return (
    <>
      <div className="stats-grid">
        <div className="panel stat">
          <p className="label">Total value</p>
          <b>{fmtUsd(scan.totalUsd)}</b>
        </div>
        <div className="panel stat">
          <p className="label">SOL</p>
          <b>{fmtAmount(scan.sol)}</b>
          <span className="muted tiny">{scan.solPriceUsd !== null ? fmtUsd(scan.sol * scan.solPriceUsd) : "–"}</span>
        </div>
        <div className="panel stat">
          <p className="label">Tokens</p>
          <b>{scan.rows.filter((r) => r.program !== "native").length}</b>
          <span className="muted tiny">
            {scan.unpricedCount} without a market · {scan.nftCount} NFTs
          </span>
        </div>
        <div className={`panel stat${scan.highRiskCount ? " stat-high" : ""}`}>
          <p className="label">In high-risk tokens</p>
          <b>{fmtUsd(scan.highRiskUsd)}</b>
          <span className="muted tiny">{scan.highRiskCount} of the biggest positions</span>
        </div>
      </div>

      <section className="panel" aria-labelledby="holdings-title">
        <div className="panel-title" style={{ justifyContent: "space-between" }}>
          <h2 id="holdings-title" className="label">
            Holdings
          </h2>
          {own ? (
            <Link className="btn btn-sm" href="/portfolio">
              Track in portfolio
            </Link>
          ) : null}
        </div>
        {priced.length === 0 ? (
          <p className="muted">No tokens with a market price in this wallet.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Token</th>
                  <th className="r hide-sm">Amount</th>
                  <th className="r hide-sm">Price</th>
                  <th className="r">Value</th>
                  <th className="r">Risk</th>
                </tr>
              </thead>
              <tbody>
                {priced.map((r) => (
                  <tr key={r.mint}>
                    <td>
                      <span className="token-cell">
                        {r.image ? (
                          <img src={r.image} alt="" width={24} height={24} loading="lazy" />
                        ) : (
                          <span className="token-fallback" aria-hidden>
                            {r.symbol.slice(0, 1)}
                          </span>
                        )}
                        <span>
                          <span className="cell-title" style={{ display: "block" }}>
                            {r.program === "native" ? (
                              "SOL"
                            ) : (
                              <Link className="row-link" href={`/t/${r.mint}`} prefetch={false}>
                                ${r.symbol}
                              </Link>
                            )}
                          </span>
                          <span className="cell-sub" style={{ display: "block" }}>
                            {r.name}
                          </span>
                        </span>
                      </span>
                    </td>
                    <td className="r num hide-sm">{fmtAmount(r.amount)}</td>
                    <td className="r num hide-sm">{fmtPrice(r.priceUsd)}</td>
                    <td className="r num">{fmtUsd(r.valueUsd)}</td>
                    <td className="r">
                      {r.risk ? (
                        <span className={`risk-chip ${r.risk.level}`}>
                          {r.risk.score} · {LEVEL_LABEL[r.risk.level]}
                        </span>
                      ) : (
                        <span className="muted tiny">{r.program === "native" ? "" : "–"}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {unpriced.length ? (
          <details className="unpriced">
            <summary className="muted">
              {unpriced.length} {unpriced.length === 1 ? "token" : "tokens"} without a market price (often airdropped spam). Do not interact with tokens you do not recognise.
            </summary>
            <ul>
              {unpriced.slice(0, 100).map((r) => (
                <li key={r.mint} className="mono tiny">
                  <a href={`https://solscan.io/token/${r.mint}`} target="_blank" rel="noopener noreferrer">
                    {shortAddress(r.mint)}
                  </a>{" "}
                  · {fmtAmount(r.amount)}
                </li>
              ))}
            </ul>
          </details>
        ) : null}
      </section>

      <NftSection nfts={scan.nfts} fallbackCount={scan.nftCount} />
    </>
  );
}

function NftSection({ nfts, fallbackCount }: { nfts: NftSummary | null; fallbackCount: number }) {
  if (!nfts) {
    return (
      <section className="panel" aria-labelledby="nft-title">
        <h2 id="nft-title" className="label">
          NFTs
        </h2>
        <p className="muted" style={{ marginBottom: 0 }}>
          {fallbackCount} regular NFTs found. The full NFT check (compressed NFTs, collections and scam airdrops) needs an RPC with DAS support.
        </p>
      </section>
    );
  }
  const scams = nfts.items.filter((i) => i.suspicious);
  const shown = nfts.collections.filter((c) => c.suspicious < c.count).slice(0, 24);
  return (
    <section className="panel stack" style={{ gap: 16 }} aria-labelledby="nft-title">
      <h2 id="nft-title" className="label">
        NFT check
      </h2>
      <div className="nft-stats">
        <span>
          <b>{nfts.total}</b> NFTs
        </span>
        <span>
          <b>{nfts.compressed}</b> compressed
        </span>
        <span>
          <b>{nfts.verifiedCollections}</b> verified collections
        </span>
        <span className={nfts.suspicious ? "down" : ""}>
          <b>{nfts.suspicious}</b> look like scam airdrops
        </span>
      </div>

      {scams.length ? (
        <div className="notice warn">
          <strong>Do not open, &ldquo;claim&rdquo; or follow links in these NFTs.</strong> Scam airdrops lure you to a site that asks you to sign a
          transaction and then empties the wallet. You can hide or burn them in your wallet app.
          <ul className="nft-scams">
            {scams.slice(0, 20).map((n) => (
              <li key={n.id}>
                <span className="mono tiny">{n.name}</span>
                <span className="muted tiny"> · {n.reason}</span>
              </li>
            ))}
          </ul>
          {scams.length > 20 ? <p className="muted tiny">And {scams.length - 20} more.</p> : null}
        </div>
      ) : nfts.total ? (
        <p className="muted" style={{ margin: 0 }}>
          No obvious scam airdrops found.
        </p>
      ) : (
        <p className="muted" style={{ margin: 0 }}>
          This wallet holds no NFTs.
        </p>
      )}

      {shown.length ? (
        <div className="nft-grid">
          {shown.map((c) => (
            <div key={c.key} className="nft-card">
              {c.image ? <img src={c.image} alt="" loading="lazy" referrerPolicy="no-referrer" /> : <span className="nft-blank" aria-hidden />}
              <span className="nft-name">{c.name}</span>
              <span className="muted tiny">
                {c.count} {c.count === 1 ? "item" : "items"}
                {c.verified ? <span className="nft-verified"> · Verified</span> : <span> · Unverified</span>}
              </span>
            </div>
          ))}
        </div>
      ) : null}
      <p className="muted tiny" style={{ margin: 0 }}>
        Verified means the collection creator signed it on-chain. It is not a guarantee of value. Floor prices for Solana NFTs are not shown.
      </p>
    </section>
  );
}
