export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
}

/** URL of the Solana Action that checks one token. */
export function actionUrl(address?: string): string {
  const base = `${siteUrl()}/api/actions/check`;
  return address ? `${base}?address=${encodeURIComponent(address)}` : base;
}

/**
 * A Blink link that works in any browser, through the dial.to interstitial.
 * Wallet extensions with Blinks turned on also unfurl it on X.
 */
export function blinkUrl(address?: string): string {
  return `https://dial.to/?action=${encodeURIComponent(`solana-action:${actionUrl(address)}`)}`;
}

export function reportUrl(address: string): string {
  return `${siteUrl()}/t/${address}`;
}

export const JUPITER_SWAP = (mint: string) => `https://jup.ag/swap/SOL-${mint}`;
export const SOLSCAN_TOKEN = (mint: string) => `https://solscan.io/token/${mint}`;
