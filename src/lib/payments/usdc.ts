/**
 * USDC on Solana devnet (Circle's devnet mint, classic SPL Token program, 6 decimals).
 * Fixed in code on purpose: the mint must never come from the client or an environment value.
 */

export const USDC_MINT_DEVNET = "4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU";
export const USDC_DECIMALS = 6;
export const SPL_TOKEN_PROGRAM = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";

/** USDC price to base units (1 USDC = 1 000 000), computed from whole cents so no float error reaches the chain. */
export function usdcToUnits(usdc: number): bigint {
  const cents = Math.round(usdc * 100);
  if (!Number.isSafeInteger(cents) || cents <= 0) throw new Error("Invalid USDC price.");
  return BigInt(cents) * BigInt(10_000);
}
