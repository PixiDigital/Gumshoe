import "server-only";
import { randomBytes } from "node:crypto";
import { address, getAddressDecoder } from "@solana/kit";
import { findAssociatedTokenPda, TOKEN_PROGRAM_ADDRESS } from "@solana-program/token";
import { kv, kvIsPersistent } from "@/lib/kv";
import { addCredits, markPaid } from "@/lib/meter";
import { PACKS, type Pack } from "@/lib/pricing";
import { isSolanaAddress } from "@/lib/solana/address";
import { DEVNET, rpc, RpcError } from "@/lib/solana/rpc";
import { SPL_TOKEN_PROGRAM, USDC_DECIMALS, USDC_MINT_DEVNET, usdcToUnits } from "./usdc";
import { verifyPayment, type ParsedTx } from "./verify";

/** Check-pack payments in USDC on Solana devnet. No private keys are involved: we only read the chain. */

const INTENT_TTL_S = 30 * 60;

export function treasury(): string | null {
  // Credits must survive restarts, so production payments need a persistent store.
  if (process.env.NODE_ENV === "production" && !kvIsPersistent) return null;
  const t = process.env.GUMSHOE_TREASURY_DEVNET?.trim() ?? "";
  return isSolanaAddress(t) ? t : null;
}

/** The treasury's USDC associated token account, always derived here and never taken from the client. */
export async function treasuryUsdcAccount(owner: string): Promise<string> {
  const [ata] = await findAssociatedTokenPda({ owner: address(owner), mint: address(USDC_MINT_DEVNET), tokenProgram: TOKEN_PROGRAM_ADDRESS });
  return ata;
}

type ParsedAccount = { owner?: string; data?: { parsed?: { type?: string; info?: { mint?: string; owner?: string; state?: string } } } } | null;

/** True when the treasury's USDC account exists, holds USDC, belongs to the treasury and is not frozen. */
async function treasuryAccountReady(owner: string, ata: string): Promise<boolean> {
  const res = await rpc<{ value: ParsedAccount }>("getAccountInfo", [ata, { encoding: "jsonParsed", commitment: "confirmed" }], { url: DEVNET, ttlS: 60 });
  const acc = res?.value;
  const info = acc?.data?.parsed?.info;
  return acc?.owner === SPL_TOKEN_PROGRAM && acc.data?.parsed?.type === "account" && info?.mint === USDC_MINT_DEVNET && info.owner === owner && info.state === "initialized";
}

/** amount is in USDC base units, kept as a string so it survives JSON exactly. */
type Intent = { wallet: string; pack: Pack["id"]; mint: string; amount: string; credits: number; createdAt: number };

export type IntentResult =
  | {
      ok: true;
      reference: string;
      treasury: string;
      treasuryAta: string;
      mint: string;
      amount: string;
      decimals: number;
      credits: number;
      cluster: "devnet";
    }
  | { ok: false; reason: "unknown_pack" | "payments_disabled" | "treasury_not_ready" | "rpc_busy" };

export async function createIntent(wallet: string, packId: string): Promise<IntentResult> {
  const pack = PACKS.find((p) => p.id === packId);
  if (!pack) return { ok: false, reason: "unknown_pack" };
  const to = treasury();
  if (!to) return { ok: false, reason: "payments_disabled" };
  const treasuryAta = await treasuryUsdcAccount(to);
  try {
    if (!(await treasuryAccountReady(to, treasuryAta))) {
      console.warn("[pay] the treasury has no usable devnet USDC account yet");
      return { ok: false, reason: "treasury_not_ready" };
    }
  } catch (err) {
    if (err instanceof RpcError) return { ok: false, reason: "rpc_busy" };
    throw err;
  }
  // A reference is just 32 random bytes shown as an address. Nobody holds a key for it.
  const reference = getAddressDecoder().decode(randomBytes(32));
  const intent: Intent = { wallet, pack: pack.id, mint: USDC_MINT_DEVNET, amount: usdcToUnits(pack.usdc).toString(), credits: pack.credits, createdAt: Date.now() };
  await kv.set(`payint:${reference}`, JSON.stringify(intent), INTENT_TTL_S);
  return { ok: true, reference, treasury: to, treasuryAta, mint: intent.mint, amount: intent.amount, decimals: USDC_DECIMALS, credits: intent.credits, cluster: "devnet" };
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
  const intent = JSON.parse(raw) as Partial<Intent>;
  // Requests from before the switch to USDC (or anything malformed) are not honoured.
  if (intent.mint !== USDC_MINT_DEVNET || typeof intent.amount !== "string" || !/^\d{1,30}$/.test(intent.amount) || typeof intent.credits !== "number" || typeof intent.createdAt !== "number") {
    return { status: "rejected", reason: "intent_expired" };
  }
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

  const check = verifyPayment(tx, {
    payer: wallet,
    treasury: to,
    treasuryAta: await treasuryUsdcAccount(to),
    mint: USDC_MINT_DEVNET,
    amount: BigInt(intent.amount),
    reference,
    notBefore: intent.createdAt - 60_000,
  });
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
