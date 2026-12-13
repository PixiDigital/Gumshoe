import { allowShared, clientKey } from "@/lib/rate-limit";
import { isSolanaAddress } from "@/lib/solana/address";
import { RpcError } from "@/lib/solana/rpc";
import { isChainKey, isEvmAddress, liveEvmMoves } from "@/lib/trace/crosschain";
import { liveMoves } from "@/lib/trace/engine";
import { looksLikeSignature } from "@/lib/trace/parse";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * GET /api/trace/live?address=...&after=<signature>
 * GET /api/trace/live?chain=ethereum&address=0x...&after=<tx hash>
 * New moves of a wallet since the last signature the page has seen. Read-only and free;
 * the page polls it while it is open, so it is rate limited per visitor and site-wide.
 */
export async function GET(req: Request) {
  if (!(await allowShared(`tracelive:${clientKey(req)}`, 12))) return Response.json({ error: "Too many requests." }, { status: 429, headers: NO_STORE });
  if (!(await allowShared("tracelive-all", 600))) return Response.json({ error: "Live tracking is busy. It will retry." }, { status: 429, headers: NO_STORE });

  const url = new URL(req.url);
  const address = url.searchParams.get("address")?.trim() ?? "";
  const after = url.searchParams.get("after")?.trim() || null;
  const chain = url.searchParams.get("chain")?.trim() || null;
  if (chain) {
    if (!isChainKey(chain) || !isEvmAddress(address)) return Response.json({ error: "Bad chain or address." }, { status: 400, headers: NO_STORE });
    if (after && !/^0x[0-9a-fA-F]{64}$/.test(after)) return Response.json({ error: "Bad transaction hash." }, { status: 400, headers: NO_STORE });
    try {
      return Response.json(await liveEvmMoves(chain, address, after), { headers: NO_STORE });
    } catch {
      return Response.json({ moves: [], newest: after, paused: true }, { headers: NO_STORE });
    }
  }
  if (!isSolanaAddress(address)) return Response.json({ error: "Not a Solana address." }, { status: 400, headers: NO_STORE });
  if (after && !looksLikeSignature(after)) return Response.json({ error: "Bad signature." }, { status: 400, headers: NO_STORE });

  try {
    const r = await liveMoves(address, after);
    return Response.json(r, { headers: NO_STORE });
  } catch (err) {
    if (err instanceof RpcError) return Response.json({ error: err.message }, { status: 502, headers: NO_STORE });
    return Response.json({ moves: [], newest: after, assets: {}, paused: true }, { headers: NO_STORE });
  }
}
