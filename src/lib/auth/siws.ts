import "server-only";
import { randomBytes } from "node:crypto";
import { address as toAddress, getPublicKeyFromAddress, signatureBytes, verifySignature } from "@solana/kit";
import { kv } from "@/lib/kv";
import { isSolanaAddress } from "@/lib/solana/address";

/**
 * Sign in with a Solana wallet: the server issues a one-time nonce inside a readable message,
 * the wallet signs that exact message (no transaction, no fee), and the server checks the
 * ed25519 signature against the wallet's public key.
 */

const NONCE_TTL_S = 600;

export function buildSignInMessage(opts: { domain: string; wallet: string; nonce: string; issuedAt: Date }): string {
  const expires = new Date(opts.issuedAt.getTime() + NONCE_TTL_S * 1000);
  return [
    `${opts.domain} wants you to sign in with your Solana account:`,
    opts.wallet,
    "",
    "Sign in to Gumshoe. This only proves you own this wallet. It does not send a transaction and costs nothing.",
    "",
    `URI: https://${opts.domain}`,
    "Version: 1",
    `Nonce: ${opts.nonce}`,
    `Issued At: ${opts.issuedAt.toISOString()}`,
    `Expiration Time: ${expires.toISOString()}`,
  ].join("\n");
}

/** Creates a nonce bound to one wallet and stores the exact message we expect back. */
export async function issueChallenge(wallet: string, domain: string): Promise<{ nonce: string; message: string }> {
  if (!isSolanaAddress(wallet)) throw new Error("invalid wallet");
  const nonce = randomBytes(16).toString("hex");
  const message = buildSignInMessage({ domain, wallet, nonce, issuedAt: new Date() });
  await kv.set(`siws:${nonce}`, JSON.stringify({ wallet, message }), NONCE_TTL_S);
  return { nonce, message };
}

/**
 * Checks a signed challenge. The nonce is consumed first, so a signature can never be replayed.
 * Returns the verified wallet address or null.
 */
export async function verifyChallenge(input: { wallet: string; nonce: string; signature: string }): Promise<string | null> {
  if (!isSolanaAddress(input.wallet) || !/^[0-9a-f]{32}$/.test(input.nonce)) return null;
  const stored = await kv.get(`siws:${input.nonce}`);
  if (!stored || !(await kv.del(`siws:${input.nonce}`))) return null;
  const { wallet, message } = JSON.parse(stored) as { wallet: string; message: string };
  if (wallet !== input.wallet) return null;

  const sig = Buffer.from(input.signature, "base64");
  if (sig.length !== 64) return null;
  try {
    const key = await getPublicKeyFromAddress(toAddress(wallet));
    const ok = await verifySignature(key, signatureBytes(new Uint8Array(sig)), new TextEncoder().encode(message));
    return ok ? wallet : null;
  } catch {
    return null;
  }
}
