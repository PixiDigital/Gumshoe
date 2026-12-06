/** Prices and packs, shared by the server and the pricing page. Payments run on Solana devnet for now. */

export const WALLET_SCAN_COST = 5;

export type Pack = { id: "starter" | "plus"; credits: number; sol: number; label: string; note: string };

export const PACKS: Pack[] = [
  { id: "starter", credits: 25, sol: 0.05, label: "Starter", note: "Unlocks analysis and wallet scans. 25 extra token checks, or 5 wallet scans." },
  { id: "plus", credits: 100, sol: 0.15, label: "Plus", note: "Unlocks analysis and wallet scans. 100 extra checks for active traders." },
];

