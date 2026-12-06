import { issueChallenge } from "@/lib/auth/siws";
import { sameOrigin, sessionSecretReady } from "@/lib/auth/session";
import { allowShared, clientKey } from "@/lib/rate-limit";
import { isSolanaAddress } from "@/lib/solana/address";

export const dynamic = "force-dynamic";

/** POST { wallet } -> { nonce, message } for the wallet to sign. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "Bad origin." }, { status: 403 });
  if (!(await allowShared(`nonce:${clientKey(req)}`, 10))) return Response.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
  if (!sessionSecretReady()) return Response.json({ error: "Sign-in is not configured on this server yet." }, { status: 503 });
  const body = (await req.json().catch(() => null)) as { wallet?: unknown } | null;
  const wallet = typeof body?.wallet === "string" ? body.wallet : "";
  if (!isSolanaAddress(wallet)) return Response.json({ error: "Invalid wallet address." }, { status: 400 });
  const domain = req.headers.get("x-forwarded-host") || req.headers.get("host") || "gumshoe";
  const challenge = await issueChallenge(wallet, domain);
  return Response.json(challenge, { headers: { "Cache-Control": "no-store" } });
}
