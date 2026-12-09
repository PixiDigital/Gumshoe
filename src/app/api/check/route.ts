import { MissingApiKeyError } from "@/lib/coingecko/http";
import { allowShared, clientKey } from "@/lib/rate-limit";
import { currentWallet, sameOrigin, visitorId } from "@/lib/auth/session";
import { meterTokenView } from "@/lib/meter";
import { buildReport, resolveQuery, TokenNotFoundError } from "@/lib/report";

export const dynamic = "force-dynamic";

/**
 * POST /api/check { q: <address or ticker> }  ->  risk score, reasons and key numbers as JSON.
 * POST with an origin check, because it spends a free check or a credit: a plain GET link
 * from another site must not be able to use up a visitor's checks.
 */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "Bad origin." }, { status: 403 });
  if (!(await allowShared(`check:${clientKey(req)}`, 30))) {
    return Response.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
  }
  const body = (await req.json().catch(() => null)) as { q?: unknown } | null;
  const q = typeof body?.q === "string" ? body.q : "";
  try {
    const candidates = await resolveQuery(q);
    if (candidates.length === 0) return Response.json({ error: "No Solana token found." }, { status: 404 });
    const report = await buildReport(candidates[0].address);
    // Same free-check rules as the website, so the API is not a way around them.
    const gate = await meterTokenView({ wallet: await currentWallet(), ip: await visitorId() }, report.address);
    if (!gate.ok) {
      return Response.json(
        { error: gate.reason === "sign_in" ? "Free checks without a wallet are used for today. Connect a wallet on the website for more." : "Out of checks. Buy a check pack on the website." },
        { status: 402, headers: { "Cache-Control": "no-store" } },
      );
    }
    return Response.json(
      {
        ...report,
        otherMatches: candidates.slice(1).map((c) => ({ address: c.address, symbol: c.symbol, name: c.name })),
        disclaimer: "Not financial advice.",
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (err) {
    if (err instanceof TokenNotFoundError) return Response.json({ error: "Token not found on Solana." }, { status: 404 });
    if (err instanceof MissingApiKeyError) return Response.json({ error: "Server is missing its data key." }, { status: 503 });
    return Response.json({ error: "Data source unavailable. Try again shortly." }, { status: 502 });
  }
}
