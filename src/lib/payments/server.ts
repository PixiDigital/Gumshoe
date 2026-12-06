import "server-only";
import { randomBytes } from "node:crypto";
import { getAddressDecoder } from "@solana/kit";
import { kv, kvIsPersistent } from "@/lib/kv";
import { addCredits, markPaid } from "@/lib/meter";
import { PACKS, type Pack } from "@/lib/pricing";
import { isSolanaAddress } from "@/lib/solana/address";
import { DEVNET, rpc, RpcError } from "@/lib/solana/rpc";
import { verifyPayment, type ParsedTx } from "./verify";

/** Check-pack payments on Solana devnet. No private keys are involved: we only read the chain. */

const INTENT_TTL_S = 30 * 60;
const LAMPORTS_PER_SOL = 1_000_000_000;

export function treasury(): string | null {
  // Credits must survive restarts, so production payments need a persistent store.
  if (process.env.NODE_ENV === "production" && !kvIsPersistent) return null;
  const t = process.env.GUMSHOE_TREASURY_DEVNET?.trim() ?? "";
  return isSolanaAddress(t) ? t : null;
}

type Intent = { wallet: string; pack: Pack["id"]; lamports: number; credits: number; createdAt: number };

export async function createIntent(wallet: string, packId: string) {
  const pack = PACKS.find((p) => p.id === packId);
  const to = treasury();
  if (!pack || !to) return null;
  // A reference is just 32 random bytes shown as an address. Nobody holds a key for it.
  const reference = getAddressDecoder().decode(randomBytes(32));
  const intent: Intent = { wallet, pack: pack.id, lamports: Math.round(pack.sol * LAMPORTS_PER_SOL), credits: pack.credits, createdAt: Date.now() };
  await kv.set(`payint:${reference}`, JSON.stringify(intent), INTENT_TTL_S);
  return { reference, treasury: to, lamports: intent.lamports, credits: intent.credits, cluster: "devnet" as const };
}

export type ConfirmResult =
  | { status: "credited"; credits: number; added: number }
  | { status: "pending" }
  | { status: "rejected"; reason: string };

export async function confirmPayment(wallet: string, reference: string, signature: string): Promise<ConfirmResult> {
  const to = treasury();
  if (!to) return { status: "rejected", reason: "payments_disabled" };
  if (!/^[1-9A-HJ-NP-Za-km-z]{64,90}$/.test(signature) || !isSolanaAddress(reference)) return { status: "rejected", reason: "bad_input" };

  const raw = await kv.get(`payint:${reference}`);
  if (!raw) return { status: "rejected", reason: "intent_expired" };
  const intent = JSON.parse(raw) as Intent;
  if (intent.wallet !== wallet) return { status: "rejected", reason: "wrong_wallet" };

  let tx: ParsedTx | null;
  try {
    tx = await rpc<ParsedTx | null>("getTransaction", [signature, { encoding: "jsonParsed", commitment: "confirmed", maxSupportedTransactionVersion: 0 }], { url: DEVNET });
  } catch (err) {
    if (err instanceof RpcError) return { status: "pending" };
    throw err;
  }
  if (!tx) {
    console.warn(`[pay] transaction ${signature.slice(0, 8)}… not found on devnet yet`);
    return { status: "pending" };
  }

  const check = verifyPayment(tx, { payer: wallet, treasury: to, lamports: intent.lamports, reference, notBefore: intent.createdAt - 60_000 });
  if (!check.ok) {
    console.warn(`[pay] transaction ${signature.slice(0, 8)}… rejected: ${check.reason}`);
    return { status: "rejected", reason: check.reason };
  }

  // One signature and one intent can only ever be credited once.
  if (!(await kv.setNx(`paysig:${signature}`, wallet, 90 * 86_400))) return { status: "rejected", reason: "already_used" };
  if (!(await kv.del(`payint:${reference}`))) return { status: "rejected", reason: "already_used" };
  const credits = await addCredits(wallet, intent.credits);
  await markPaid(wallet);
  return { status: "credited", credits, added: intent.credits };
}
