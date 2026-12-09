export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
}

export function reportUrl(address: string): string {
  return `${siteUrl()}/t/${address}`;
}

export const JUPITER_SWAP = (mint: string) => `https://jup.ag/swap/SOL-${mint}`;
export const SOLSCAN_TOKEN = (mint: string) => `https://solscan.io/token/${mint}`;
export const SOLSCAN_ACCOUNT = (address: string) => `https://solscan.io/account/${address}`;
export const SOLSCAN_TX = (signature: string) => `https://solscan.io/tx/${signature}`;
