import "server-only";
import { getTokensMulti } from "@/lib/coingecko/onchain";
import { buildReport } from "@/lib/report";
import type { RiskLevel } from "@/lib/risk/score";
import { LAMPORTS_PER_SOL, looksLikeNft, WSOL_MINT } from "@/lib/solana/holdings";
import { summarizeNfts, type NftSummary } from "@/lib/solana/nfts";
import { getNftAssets, getSolBalanceLamports, getWalletTokens } from "@/lib/solana/rpc";

/** Wallet scan: what a wallet holds, what it is worth, and how risky the biggest positions are. */

const MAX_PRICED = 200;
const RISK_TOP_N = 8;

export type WalletRow = {
  mint: string;
  symbol: string;
  name: string;
  image: string | null;
  amount: number;
  priceUsd: number | null;
  valueUsd: number | null;
  liquidityUsd: number | null;
  risk: { score: number; level: RiskLevel } | null;
  program: "native" | "token" | "token-2022";
};

export type WalletScan = {
  address: string;
  sol: number;
  solPriceUsd: number | null;
  totalUsd: number;
  rows: WalletRow[];
  unpricedCount: number;
  nftCount: number;
  /** Full NFT check, or null when the RPC has no DAS support. */
  nfts: NftSummary | null;
  highRiskUsd: number;
  highRiskCount: number;
  scannedAt: string;
};

function num(v: string | null | undefined): number | null {
  if (v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export async function buildWalletScan(address: string): Promise<WalletScan> {
  const [lamports, tokens, dasAssets] = await Promise.all([getSolBalanceLamports(address), getWalletTokens(address), getNftAssets(address)]);
  const nftSummary = dasAssets ? summarizeNfts(dasAssets) : null;
  const nfts = tokens.filter(looksLikeNft);
  const fungible = tokens.filter((t) => !looksLikeNft(t));

  const prices = await getTokensMulti([WSOL_MINT, ...fungible.slice(0, MAX_PRICED).map((t) => t.mint)]);
  const sol = lamports / LAMPORTS_PER_SOL;
  const solPrice = num(prices.get(WSOL_MINT)?.price_usd);

  const rows: WalletRow[] = [];
  if (sol > 0) {
    rows.push({
      mint: WSOL_MINT,
      symbol: "SOL",
      name: "Solana",
      image: prices.get(WSOL_MINT)?.image_url ?? null,
      amount: sol,
      priceUsd: solPrice,
      valueUsd: solPrice !== null ? sol * solPrice : null,
      liquidityUsd: null,
      risk: null,
      program: "native",
    });
  }

  let unpricedCount = 0;
  for (const t of fungible) {
    const p = prices.get(t.mint);
    const price = num(p?.price_usd);
    if (!p || price === null) unpricedCount++;
    rows.push({
      mint: t.mint,
      symbol: p?.symbol || "?",
      name: p?.name || "Unknown token",
      image: p?.image_url && !p.image_url.includes("missing") ? p.image_url : null,
      amount: t.amount,
      priceUsd: price,
      valueUsd: price !== null ? t.amount * price : null,
      liquidityUsd: num(p?.total_reserve_in_usd),
      risk: null,
      program: t.program,
    });
  }

  rows.sort((a, b) => (b.valueUsd ?? -1) - (a.valueUsd ?? -1));

  // Risk score for the biggest token positions (SOL itself is not scored).
  const toScore = rows.filter((r) => r.program !== "native" && r.valueUsd !== null && r.valueUsd > 0.5).slice(0, RISK_TOP_N);
  const scored = await Promise.allSettled(toScore.map((r) => buildReport(r.mint, { funding: "cached" })));
  scored.forEach((res, i) => {
    if (res.status === "fulfilled") toScore[i].risk = { score: res.value.risk.score, level: res.value.risk.level };
  });

  const totalUsd = rows.reduce((s, r) => s + (r.valueUsd ?? 0), 0);
  const high = rows.filter((r) => r.risk?.level === "HIGH_RISK");
  return {
    address,
    sol,
    solPriceUsd: solPrice,
    totalUsd,
    rows,
    unpricedCount,
    nftCount: nftSummary ? nftSummary.total : nfts.length,
    nfts: nftSummary,
    highRiskUsd: high.reduce((s, r) => s + (r.valueUsd ?? 0), 0),
    highRiskCount: high.length,
    scannedAt: new Date().toISOString(),
  };
}
