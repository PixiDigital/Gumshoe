import { currentWallet, sameOrigin, visitorId } from "@/lib/auth/session";
import { meterTokenView } from "@/lib/meter";
import { allowShared, clientKey } from "@/lib/rate-limit";
import { isSolanaAddress } from "@/lib/solana/address";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * POST /api/check/run { address }
 * Runs the Gumshoe risk check for one token: spends one free check (or one credit when the
 * free checks are used). Without a wallet, a few free checks a day are counted per hashed IP.
 * Running the same token again the same day costs nothing.
 */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "Bad origin." }, { status: 403, headers: NO_STORE });
  if (!(await allowShared(`run:${clientKey(req)}`, 30))) return Response.json({ error: "Too many requests. Try again in a minute." }, { status: 429, headers: NO_STORE });

  const body = (await req.json().catch(() => null)) as { address?: unknown } | null;
  const address = typeof body?.address === "string" ? body.address.trim() : "";
  if (!isSolanaAddress(address)) return Response.json({ error: "Not a Solana address." }, { status: 400, headers: NO_STORE });

  const wallet = await currentWallet();

  try {
    const r = await meterTokenView({ wallet, ip: await visitorId() }, address);
    if (!r.ok) return Response.json({ reason: r.reason, credits: r.credits }, { status: r.reason === "sign_in" ? 401 : 402, headers: NO_STORE });
    return Response.json({ ok: true, via: r.via, freeLeft: r.freeLeft, credits: r.credits }, { headers: NO_STORE });
  } catch (err) {
    console.error("run check failed", err instanceof Error ? err.message : err);
    return Response.json({ error: "Could not run the check right now. Try again shortly." }, { status: 503, headers: NO_STORE });
  }
}
