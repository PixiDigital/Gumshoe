import { MissingApiKeyError } from "@/lib/coingecko/http";
import { allow, clientKey } from "@/lib/rate-limit";
import { isSolanaAddress } from "@/lib/solana/address";
import { listTrades } from "@/lib/terminal";

export const dynamic = "force-dynamic";

/** GET /api/terminal/trades?pool=<address> -> latest trades of one Solana pool. */
export async function GET(req: Request) {
  if (!allow(`trades:${clientKey(req)}`, 120)) return Response.json({ error: "Too many requests." }, { status: 429 });
  const pool = new URL(req.url).searchParams.get("pool") ?? "";
  if (!isSolanaAddress(pool)) return Response.json({ error: "Invalid pool address." }, { status: 400 });
  try {
    const trades = await listTrades(pool, 60);
    if (!trades) return Response.json({ error: "Trades are not available for this pool." }, { status: 404 });
    return Response.json({ trades, at: new Date().toISOString() }, { headers: { "Cache-Control": "private, max-age=2" } });
  } catch (err) {
    if (err instanceof MissingApiKeyError) return Response.json({ error: "The data connection is not set up yet." }, { status: 503 });
    return Response.json({ error: "Trades could not load right now." }, { status: 502 });
  }
}
