import { cookies } from "next/headers";
import { createSessionToken, sameOrigin, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth/session";
import { verifyChallenge } from "@/lib/auth/siws";
import { allowShared, clientKey } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/** POST { wallet, nonce, signature(base64) } -> sets the session cookie. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "Bad origin." }, { status: 403 });
  if (!(await allowShared(`verify:${clientKey(req)}`, 10))) return Response.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const wallet = await verifyChallenge({
    wallet: typeof body?.wallet === "string" ? body.wallet : "",
    nonce: typeof body?.nonce === "string" ? body.nonce : "",
    signature: typeof body?.signature === "string" ? body.signature : "",
  });
  if (!wallet) return Response.json({ error: "Signature could not be verified. Please try again." }, { status: 401 });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, createSessionToken(wallet), sessionCookieOptions);
  return Response.json({ wallet }, { headers: { "Cache-Control": "no-store" } });
}
