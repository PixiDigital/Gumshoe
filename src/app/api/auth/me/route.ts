import { currentWallet, visitorId } from "@/lib/auth/session";
import { freeLeft, freePerDay, getCredits, isPaid } from "@/lib/meter";

export const dynamic = "force-dynamic";

/** GET -> { wallet, paid, freeLeft, freePerDay, credits } for the header. */
export async function GET() {
  const wallet = await currentWallet();
  const ip = await visitorId();
  const [left, credits, paid] = await Promise.all([freeLeft({ wallet, ip }), wallet ? getCredits(wallet) : Promise.resolve(0), isPaid(wallet)]);
  return Response.json({ wallet, paid, freeLeft: left, freePerDay: freePerDay({ wallet, ip }), credits }, { headers: { "Cache-Control": "no-store" } });
}
