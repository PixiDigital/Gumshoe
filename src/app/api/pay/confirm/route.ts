import { currentWallet, sameOrigin } from "@/lib/auth/session";
import { confirmPayment } from "@/lib/payments/server";
import { allowShared, clientKey } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const MESSAGES: Record<string, string> = {
  payments_disabled: "Payments are not switched on yet on this server.",
  bad_input: "That payment could not be read.",
  intent_expired: "This payment request expired. Start again.",
  wrong_wallet: "This payment belongs to another wallet.",
  already_used: "This payment was already credited.",
  failed_on_chain: "The transaction failed on-chain. Nothing was charged.",
  payer_not_signer: "This transaction was not signed by your signed-in wallet.",
  missing_reference: "This transaction is not the one Gumshoe asked for. Start the payment again.",
  too_old: "This transaction is older than the payment request. Start the payment again.",
  no_transfer: "No USDC transfer from your wallet to Gumshoe was found in this transaction.",
  amount_too_low: "The USDC amount sent is lower than the pack price.",
  balance_not_received: "Gumshoe's USDC account did not receive the amount. Paying from the receiving wallet itself does not count.",
};

/** POST { reference, signature } -> credits the pack once the devnet USDC transfer is confirmed. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "Bad origin." }, { status: 403 });
  if (!(await allowShared(`payconf:${clientKey(req)}`, 40))) return Response.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
  const wallet = await currentWallet();
  if (!wallet) return Response.json({ error: "Connect your wallet first." }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { reference?: unknown; signature?: unknown } | null;
  const r = await confirmPayment(wallet, typeof body?.reference === "string" ? body.reference : "", typeof body?.signature === "string" ? body.signature : "");
  if (r.status === "credited") return Response.json(r);
  if (r.status === "pending") return Response.json(r, { status: 202 });
  return Response.json({ status: "rejected", error: MESSAGES[r.reason] ?? "The payment could not be verified." }, { status: 400 });
}
