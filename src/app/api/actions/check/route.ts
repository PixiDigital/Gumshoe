import type { ActionPostRequest } from "@solana/actions-spec";
import { actionError, actionsJson, coverAction, optionsResponse, postResult } from "@/lib/actions";
import { MissingApiKeyError } from "@/lib/coingecko/http";
import { allowShared, clientKey } from "@/lib/rate-limit";
import { buildReport, resolveQuery, TokenNotFoundError } from "@/lib/report";
import { normaliseQuery } from "@/lib/solana/address";

export const dynamic = "force-dynamic";

/** Blink metadata: input field + "Check token" button. */
export async function GET() {
  return actionsJson(coverAction());
}

export const OPTIONS = optionsResponse;

/**
 * Read-only check. Returns the result as the next Blink state.
 * No transaction is built and nothing needs to be signed.
 */
export async function POST(req: Request) {
  if (!(await allowShared(`action:${clientKey(req)}`, 20))) return actionError("Too many checks. Try again in a minute.", 429);

  const url = new URL(req.url);
  let body: Partial<ActionPostRequest> = {};
  try {
    body = (await req.json()) as Partial<ActionPostRequest>;
  } catch {
    // Some clients send no body for a post action. The query string still has the input.
  }
  const fromBody = body.data && typeof body.data === "object" ? (body.data as Record<string, unknown>).q : undefined;
  const raw = url.searchParams.get("q") ?? (typeof fromBody === "string" ? fromBody : "");
  const q = normaliseQuery(raw);
  if (!q || q === "{q}") return actionError("Paste a Solana token address or a ticker.");

  try {
    const candidates = await resolveQuery(q);
    if (candidates.length === 0) return actionError(`No Solana token found for "${q}". Try the token address.`, 404);
    const report = await buildReport(candidates[0].address);
    return actionsJson(postResult(report));
  } catch (err) {
    if (err instanceof TokenNotFoundError) return actionError("This address is not a token we can find on Solana.", 404);
    if (err instanceof MissingApiKeyError) return actionError("Gumshoe is not set up yet. Try again later.", 503);
    return actionError("Data is not available right now. Try again in a minute.", 502);
  }
}
