import { MissingApiKeyError } from "@/lib/coingecko/http";
import { loadTopPage } from "@/lib/coingecko/markets";
import { allowShared, clientKey } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/**
 * GET /api/top -> the top 100 coins, market overview, trending coins and gainers.
 * Used by the Top 100 page to stay live. CoinGecko answers are cached on the server for
 * 30 s, so many visitors cost no extra API calls.
 */
export async function GET(req: Request) {
  if (!(await allowShared(`top:${clientKey(req)}`, 30))) return Response.json({ error: "Too many requests." }, { status: 429 });
  try {
    const page = await loadTopPage();
    if (!page) return Response.json({ error: "Prices could not load right now." }, { status: 502 });
    return Response.json(page, { headers: { "Cache-Control": "private, max-age=10" } });
  } catch (err) {
    if (err instanceof MissingApiKeyError) return Response.json({ error: "The data connection is not set up yet." }, { status: 503 });
    return Response.json({ error: "Prices could not load right now." }, { status: 502 });
  }
}
