import type { TrendingDuration } from "@/lib/coingecko/onchain";
import { MissingApiKeyError } from "@/lib/coingecko/http";
import { allowShared, clientKey } from "@/lib/rate-limit";
import { DURATIONS, listPairs, MAX_PAGE, searchPairs, TERMINAL_TABS, type TerminalTab } from "@/lib/terminal";

export const dynamic = "force-dynamic";

/**
 * GET /api/terminal/pairs?tab=<tab>&d=<d>&page=<n>  or  ?q=<search>  ->  the rows of one Terminal list.
 * Used by the live table between page loads. CoinGecko lists are cached on the server, so many
 * visitors polling this cost no extra API calls.
 */
export async function GET(req: Request) {
  if (!(await allowShared(`pairs:${clientKey(req)}`, 30))) return Response.json({ error: "Too many requests." }, { status: 429 });
  const sp = new URL(req.url).searchParams;
  const q = (sp.get("q") ?? "").trim().slice(0, 64);
  const tab = TERMINAL_TABS.some((t) => t.id === sp.get("tab")) ? (sp.get("tab") as TerminalTab) : "trending";
  const d = DURATIONS.includes(sp.get("d") as TrendingDuration) ? (sp.get("d") as TrendingDuration) : "1h";
  const page = Math.min(Math.max(1, Number.parseInt(sp.get("page") ?? "1", 10) || 1), MAX_PAGE);
  try {
    const rows = q ? await searchPairs(q) : await listPairs(tab, page, d);
    if (!rows) return Response.json({ error: "Pairs could not load right now." }, { status: 502 });
    return Response.json({ rows }, { headers: { "Cache-Control": "private, max-age=5" } });
  } catch (err) {
    if (err instanceof MissingApiKeyError) return Response.json({ error: "The data connection is not set up yet." }, { status: 503 });
    return Response.json({ error: "Pairs could not load right now." }, { status: 502 });
  }
}
