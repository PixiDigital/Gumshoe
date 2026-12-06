import { MissingApiKeyError } from "@/lib/coingecko/http";
import { COIN_ID, getCoinPrice } from "@/lib/coingecko/coin";
import { allowShared, clientKey } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/** GET /api/coin?id=<coin id> -> {price, change24h}: the live price on the coin page. */
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!COIN_ID.test(id)) return Response.json({ error: "Bad request" }, { status: 400 });
  if (!(await allowShared(`coin:${clientKey(req)}`, 40))) return Response.json({ error: "Too many requests." }, { status: 429 });
  try {
    const p = await getCoinPrice(id);
    if (!p) return Response.json({ error: "Price not available." }, { status: 404 });
    return Response.json(p, { headers: { "Cache-Control": "private, max-age=5" } });
  } catch (err) {
    if (err instanceof MissingApiKeyError) return Response.json({ error: "The data connection is not set up yet." }, { status: 503 });
    return Response.json({ error: "Price could not load right now." }, { status: 502 });
  }
}
