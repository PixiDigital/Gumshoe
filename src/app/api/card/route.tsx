import { renderCoverCard, renderTokenCard, type CardFormat } from "@/lib/card";
import { allowShared, clientKey } from "@/lib/rate-limit";
import { buildReport } from "@/lib/report";
import { isSolanaAddress } from "@/lib/solana/address";

export const dynamic = "force-dynamic";

/** GET /api/card?address=<mint>&format=og|square  ->  PNG share card. Without address: cover image. */
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const format: CardFormat = params.get("format") === "square" ? "square" : "og";
  const address = params.get("address") ?? "";
  const cacheHeaders = { "Cache-Control": "public, max-age=60, s-maxage=300, stale-while-revalidate=600" };

  if (!address) {
    const img = await renderCoverCard(format);
    img.headers.set("Cache-Control", "public, max-age=3600, s-maxage=86400");
    return img;
  }
  if (!isSolanaAddress(address)) return new Response("Invalid address", { status: 400 });
  if (!(await allowShared(`card:${clientKey(req)}`, 40))) return new Response("Too many requests", { status: 429 });

  try {
    const report = await buildReport(address, { funding: "cached" });
    const img = await renderTokenCard(report, format);
    for (const [k, v] of Object.entries(cacheHeaders)) img.headers.set(k, v);
    return img;
  } catch {
    const img = await renderCoverCard(format);
    img.headers.set("Cache-Control", "no-store");
    return img;
  }
}
