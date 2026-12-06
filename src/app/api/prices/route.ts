import { MissingApiKeyError } from "@/lib/coingecko/http";
import { getTokensMulti } from "@/lib/coingecko/onchain";
import { allow, clientKey } from "@/lib/rate-limit";
import { isSolanaAddress } from "@/lib/solana/address";

export const dynamic = "force-dynamic";

/** GET /api/prices?mints=a,b,c (max 100) -> { prices: { [mint]: { priceUsd, symbol, name, image } } } */
export async function GET(req: Request) {
  if (!allow(`prices:${clientKey(req)}`, 30)) return Response.json({ error: "Too many requests." }, { status: 429 });
  const mints = (new URL(req.url).searchParams.get("mints") ?? "").split(",").filter(isSolanaAddress).slice(0, 100);
  if (!mints.length) return Response.json({ prices: {} });
  try {
    const data = await getTokensMulti(mints);
    const prices: Record<string, { priceUsd: number | null; symbol: string | null; name: string | null; image: string | null }> = {};
    for (const m of mints) {
      const t = data.get(m);
      const p = t?.price_usd ? Number(t.price_usd) : NaN;
      prices[m] = { priceUsd: Number.isFinite(p) ? p : null, symbol: t?.symbol ?? null, name: t?.name ?? null, image: t?.image_url && !t.image_url.includes("missing") ? t.image_url : null };
    }
    return Response.json({ prices, at: new Date().toISOString() }, { headers: { "Cache-Control": "private, max-age=20" } });
  } catch (err) {
    if (err instanceof MissingApiKeyError) return Response.json({ error: "Server is missing its data key." }, { status: 503 });
    return Response.json({ error: "Prices are unavailable right now." }, { status: 502 });
  }
}
