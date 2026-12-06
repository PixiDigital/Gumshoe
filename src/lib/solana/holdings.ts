/** Pure helpers for wallet holdings (no network, safe to unit test). */

export const TOKEN_PROGRAM = "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA";
export const TOKEN_2022_PROGRAM = "TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb";
export const WSOL_MINT = "So11111111111111111111111111111111111111112";
export const LAMPORTS_PER_SOL = 1_000_000_000;

export type Holding = {
  mint: string;
  /** Raw integer amount as a string (can exceed Number range). */
  raw: string;
  decimals: number;
  amount: number;
  program: "token" | "token-2022";
};

/** Shape of one item in a jsonParsed getTokenAccountsByOwner response. */
export type ParsedTokenAccount = {
  pubkey: string;
  account: {
    data: {
      parsed?: {
        type?: string;
        info?: { mint?: string; owner?: string; tokenAmount?: { amount?: string; decimals?: number } };
      };
      program?: string;
    };
  };
};

export function rawToAmount(raw: string, decimals: number): number {
  if (!/^\d+$/.test(raw)) return 0;
  if (decimals <= 0) return Number(raw);
  const padded = raw.padStart(decimals + 1, "0");
  return Number(`${padded.slice(0, -decimals)}.${padded.slice(-decimals)}`);
}

/** Merges token accounts by mint and drops empty ones. */
export function parseTokenAccounts(items: ParsedTokenAccount[], program: Holding["program"]): Holding[] {
  const byMint = new Map<string, { raw: bigint; decimals: number }>();
  for (const it of items) {
    const info = it.account?.data?.parsed?.info;
    const mint = info?.mint;
    const raw = info?.tokenAmount?.amount;
    const decimals = info?.tokenAmount?.decimals;
    if (!mint || typeof raw !== "string" || !/^\d+$/.test(raw) || typeof decimals !== "number") continue;
    const prev = byMint.get(mint);
    byMint.set(mint, { raw: (prev?.raw ?? BigInt(0)) + BigInt(raw), decimals });
  }
  const out: Holding[] = [];
  for (const [mint, { raw, decimals }] of byMint) {
    if (raw === BigInt(0)) continue;
    const s = raw.toString();
    out.push({ mint, raw: s, decimals, amount: rawToAmount(s, decimals), program });
  }
  return out;
}

/** An amount of exactly 1 with 0 decimals is almost always an NFT. */
export function looksLikeNft(h: Holding): boolean {
  return h.decimals === 0 && h.raw === "1";
}
