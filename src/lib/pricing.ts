/** Prices and packs, shared by the server and the pricing page. Payments run on Solana devnet for now. */

export const WALLET_SCAN_COST = 5;

/** Fixed pack prices in USDC (whole dollars or cents only). */
export type Pack = { id: "starter" | "plus"; credits: number; usdc: number; label: string; note: string };

export const PACKS: Pack[] = [
  { id: "starter", credits: 25, usdc: 5, label: "Starter", note: "Unlocks analysis and wallet scans. 25 extra token checks, or 5 wallet scans." },
  { id: "plus", credits: 100, usdc: 15, label: "Plus", note: "Unlocks analysis and wallet scans. 100 extra checks for active traders." },
];
