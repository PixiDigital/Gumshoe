import { currentWallet, sameOrigin, visitorId } from "@/lib/auth/session";
import { MissingApiKeyError } from "@/lib/coingecko/http";
import { meterTrace, refundTrace, TRACE_PER_DAY } from "@/lib/meter";
import { allowShared, clientKey } from "@/lib/rate-limit";
import { isSolanaAddress } from "@/lib/solana/address";
import { RpcError } from "@/lib/solana/rpc";
import { accountKind, buildTrace, getCachedTrace, scanProject } from "@/lib/trace/engine";
import { looksLikeSignature } from "@/lib/trace/parse";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const NO_STORE = { "Cache-Control": "no-store" };

/** Site-wide caps on new traces, so RPC credits cannot be drained. */
const NEW_TRACES_PER_MINUTE = 20;
const NEW_TRACES_PER_DAY = 3_000;

/**
 * POST /api/trace { target }
 * Traces a wallet address or a transaction signature: what it did and where the money went.
 * Free for everyone, no wallet needed, up to TRACE_PER_DAY new traces a day per visitor.
 * Opening the same trace again the same day costs nothing.
 */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "Bad origin." }, { status: 403, headers: NO_STORE });
  if (!(await allowShared(`trace:${clientKey(req)}`, 10))) return Response.json({ error: "Too many requests. Try again in a minute." }, { status: 429, headers: NO_STORE });

  const body = (await req.json().catch(() => null)) as { target?: unknown; more?: unknown; mode?: unknown; at?: unknown; before?: unknown } | null;
  // "more": continue a trace that ran out of time. Transactions already read are cached, so it goes further.
  const more = body?.more === true;
  const target = typeof body?.target === "string" ? body.target.trim() : "";
  const kind = isSolanaAddress(target) ? "wallet" : looksLikeSignature(target) ? "transaction" : null;
  if (!kind) return Response.json({ error: "Paste a Solana wallet address or a transaction signature." }, { status: 400, headers: NO_STORE });

  const wallet = await currentWallet();
  const viewer = { wallet, ip: await visitorId() };

  let meter;
  try {
    meter = await meterTrace(viewer, target);
  } catch (err) {
    console.error("trace meter failed", err instanceof Error ? err.message : err);
    return Response.json({ error: "Could not start the trace right now. Try again shortly." }, { status: 503, headers: NO_STORE });
  }
  if (!meter.ok) return Response.json({ reason: "limit", perDay: TRACE_PER_DAY }, { status: 429, headers: NO_STORE });

  try {
    if (more || !(await getCachedTrace(target)) || body?.mode === "scan" || body?.at || body?.before) {
      if (!(await allowShared("trace-new-min", NEW_TRACES_PER_MINUTE)) || !(await allowShared("trace-new-day", NEW_TRACES_PER_DAY, 86_400_000))) {
        if (!meter.repeat) await refundTrace(viewer, target);
        return Response.json({ error: "Many traces are running right now. Try again in a minute." }, { status: 429, headers: NO_STORE });
      }
    }
    // Programs and token mints are projects: scan who is using (or attacking) them.
    // A wallet can be scanned as a project too (for example a protocol vault) with mode "scan".
    const at = typeof body?.at === "number" && Number.isFinite(body.at) && body.at > 1_500_000_000 ? Math.floor(body.at) : null;
    const before = typeof body?.before === "string" && looksLikeSignature(body.before) ? body.before : null;
    const asProject = kind === "wallet" && (body?.mode === "scan" || (body?.mode !== "wallet" && (await accountKind(target)) !== "account"));
    if (asProject) {
      const scan = await scanProject(target, { at, before, fresh: more });
      return Response.json({ scan, left: meter.left, perDay: TRACE_PER_DAY }, { headers: NO_STORE });
    }
    const result = await buildTrace(target, kind, { fresh: more });
    return Response.json({ result, left: meter.left, perDay: TRACE_PER_DAY }, { headers: NO_STORE });
  } catch (err) {
    if (!meter.repeat) await refundTrace(viewer, target).catch(() => undefined);
    if (err instanceof RpcError) return Response.json({ error: `${err.message}` }, { status: 502, headers: NO_STORE });
    if (err instanceof MissingApiKeyError) return Response.json({ error: "The data connection is not set up yet." }, { status: 503, headers: NO_STORE });
    if (err instanceof Error && err.message === "Transaction not found.") return Response.json({ error: "We could not find that transaction on Solana." }, { status: 404, headers: NO_STORE });
    console.error("trace failed", err instanceof Error ? err.message : err);
    return Response.json({ error: "We could not finish this trace right now. Please try again in a minute." }, { status: 502, headers: NO_STORE });
  }
}
