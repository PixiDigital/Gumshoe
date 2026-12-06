import { MissingApiKeyError } from "@/lib/coingecko/http";
import { coinCandles, poolCandles, rwaCandles } from "@/lib/candles";
import { allow, clientKey } from "@/lib/rate-limit";
import { isSolanaAddress } from "@/lib/solana/address";
import { isTimeframe } from "@/lib/timeframes";

export const dynamic = "force-dynamic";

const RWA_ID = /^[a-z0-9._-]{1,100}$/i;

/** GET /api/candles?pool=<pool address>&tf=1m..1M  or  ?rwa=<id>  or  ?coin=<id>  ->  candles for the chart. */
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const tf = sp.get("tf");
  const pool = sp.get("pool");
  const rwa = sp.get("rwa");
  const coin = sp.get("coin");
  if (!isTimeframe(tf) || (!pool && !rwa && !coin)) return Response.json({ error: "Bad request" }, { status: 400 });
  if (pool && !isSolanaAddress(pool)) return Response.json({ error: "Bad request" }, { status: 400 });
  if (coin && !RWA_ID.test(coin)) return Response.json({ error: "Bad request" }, { status: 400 });
  if (rwa && !RWA_ID.test(rwa)) return Response.json({ error: "Bad request" }, { status: 400 });
  if (!allow(`candles:${clientKey(req)}`, 90)) return Response.json({ error: "Too many requests" }, { status: 429 });

  try {
    const candles = pool ? await poolCandles(pool, tf) : coin ? await coinCandles(coin, tf) : await rwaCandles(rwa!, tf);
    const maxAge = tf === "1m" || tf === "5m" ? 30 : 120;
    return Response.json({ candles }, { headers: { "Cache-Control": `public, s-maxage=${maxAge}, stale-while-revalidate=${maxAge * 2}` } });
  } catch (err) {
    if (err instanceof MissingApiKeyError) return Response.json({ error: "Missing data key" }, { status: 503 });
    return Response.json({ error: "Chart data unavailable" }, { status: 502 });
  }
}
