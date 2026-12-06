import { currentWallet, sameOrigin } from "@/lib/auth/session";
import { createIntent, treasury } from "@/lib/payments/server";
import { allowShared, clientKey } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/** POST { pack } -> payment details (devnet) for the signed-in wallet. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "Bad origin." }, { status: 403 });
  if (!(await allowShared(`payint:${clientKey(req)}`, 10))) return Response.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
  const wallet = await currentWallet();
  if (!wallet) return Response.json({ error: "Connect your wallet first." }, { status: 401 });
  const to = treasury();
  if (!to) return Response.json({ error: "Payments are not switched on yet on this server." }, { status: 503 });
  // A transfer to yourself moves no SOL, so it could never be verified.
  if (to === wallet) return Response.json({ error: "This wallet receives the payments. Sign in with a different wallet to buy a pack." }, { status: 400 });
  const body = (await req.json().catch(() => null)) as { pack?: unknown } | null;
  const intent = await createIntent(wallet, typeof body?.pack === "string" ? body.pack : "");
  if (!intent) return Response.json({ error: "Unknown pack." }, { status: 400 });
  return Response.json(intent, { headers: { "Cache-Control": "no-store" } });
}
