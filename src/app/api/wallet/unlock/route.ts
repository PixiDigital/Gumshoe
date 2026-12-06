import { currentWallet, sameOrigin, visitorId } from "@/lib/auth/session";
import { alreadyUnlocked, getCredits, isPaid, markUnlocked, spendCredits } from "@/lib/meter";
import { allowShared, clientKey } from "@/lib/rate-limit";
import { isSolanaAddress } from "@/lib/solana/address";
import { WALLET_SCAN_COST } from "@/lib/pricing";

export const dynamic = "force-dynamic";

/** POST { address } -> paid plan only: spends WALLET_SCAN_COST credits to unlock a scan of someone else's wallet for today. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "Bad origin." }, { status: 403 });
  if (!(await allowShared(`unlock:${clientKey(req)}`, 20))) return Response.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
  const wallet = await currentWallet();
  if (!wallet) return Response.json({ error: "Connect your wallet first." }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { address?: unknown } | null;
  const address = typeof body?.address === "string" ? body.address : "";
  if (!isSolanaAddress(address)) return Response.json({ error: "Invalid wallet address." }, { status: 400 });

  if (!(await isPaid(wallet))) return Response.json({ error: "Wallet scans are part of the paid plan. Buy any check pack to unlock them." }, { status: 402 });
  const viewer = { wallet, ip: await visitorId() };
  const key = `wallet:${address}`;
  if (address === wallet || (await alreadyUnlocked(viewer, key))) return Response.json({ ok: true, credits: await getCredits(wallet) });
  if (!(await spendCredits(wallet, WALLET_SCAN_COST))) {
    return Response.json({ error: `You need ${WALLET_SCAN_COST} credits to scan another wallet.`, credits: await getCredits(wallet) }, { status: 402 });
  }
  await markUnlocked(viewer, key);
  return Response.json({ ok: true, credits: await getCredits(wallet) });
}
