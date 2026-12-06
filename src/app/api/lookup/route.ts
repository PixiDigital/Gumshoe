import { MissingApiKeyError } from "@/lib/coingecko/http";
import { allow, clientKey } from "@/lib/rate-limit";
import { resolveQuery } from "@/lib/report";

export const dynamic = "force-dynamic";

/** GET /api/lookup?q=<ticker or address> -> up to 6 matching Solana tokens (no risk report, no check used). */
export async function GET(req: Request) {
  if (!allow(`lookup:${clientKey(req)}`, 30)) return Response.json({ error: "Too many requests." }, { status: 429 });
  const q = new URL(req.url).searchParams.get("q") ?? "";
  try {
    const found = await resolveQuery(q);
    return Response.json({ tokens: found.slice(0, 6).map((t) => ({ address: t.address, symbol: t.symbol, name: t.name, image: t.imageUrl })) });
  } catch (err) {
    if (err instanceof MissingApiKeyError) return Response.json({ error: "Server is missing its data key." }, { status: 503 });
    return Response.json({ error: "Search is unavailable right now." }, { status: 502 });
  }
}
