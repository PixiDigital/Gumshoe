import { currentWallet, sameOrigin } from "@/lib/auth/session";
import { createIntent, treasury } from "@/lib/payments/server";
import { allowShared, clientKey } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const ERRORS = {
  unknown_pack: ["Unknown pack.", 400],
  payments_disabled: ["Payments are not switched on yet on this server.", 503],
  treasury_not_ready: ["Payments are not switched on yet on this server.", 503],
  rpc_busy: ["Solana devnet is busy. Try again in a minute.", 503],
} as const;

/** POST { pack } -> USDC payment details (devnet) for the signed-in wallet. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "Bad origin." }, { status: 403 });
  if (!(await allowShared(`payint:${clientKey(req)}`, 10))) return Response.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
  const wallet = await currentWallet();
  if (!wallet) return Response.json({ error: "Connect your wallet first." }, { status: 401 });
  const to = treasury();
  if (!to) return Response.json({ error: "Payments are not switched on yet on this server." }, { status: 503 });
  // A transfer to yourself moves no USDC, so it could never be verified.
  if (to === wallet) return Response.json({ error: "This wallet receives the payments. Sign in with a different wallet to buy a pack." }, { status: 400 });
  const body = (await req.json().catch(() => null)) as { pack?: unknown } | null;
  const intent = await createIntent(wallet, typeof body?.pack === "string" ? body.pack : "");
  if (!intent.ok) {
    const [error, status] = ERRORS[intent.reason];
    return Response.json({ error }, { status });
  }
  const { reference, treasuryAta, mint, amount, decimals, credits, cluster } = intent;
  return Response.json({ reference, treasury: intent.treasury, treasuryAta, mint, amount, decimals, credits, cluster }, { headers: { "Cache-Control": "no-store" } });
}
