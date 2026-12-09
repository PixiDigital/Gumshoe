import "server-only";
import type { DasAsset } from "./nfts";
import { parseTokenAccounts, TOKEN_2022_PROGRAM, TOKEN_PROGRAM, type Holding, type ParsedTokenAccount } from "./holdings";

/**
 * Minimal Solana JSON-RPC client (read-only).
 * SOLANA_RPC_URL should point at a mainnet RPC provider (for example Helius). The public
 * endpoint works for testing but is heavily rate-limited.
 */

const MAINNET = process.env.SOLANA_RPC_URL?.trim() || "https://api.mainnet-beta.solana.com";
export const DEVNET = process.env.SOLANA_DEVNET_RPC_URL?.trim() || "https://api.devnet.solana.com";

export class RpcError extends Error {}
/** The RPC provider is rate limiting us. Callers doing many requests should stop early. */
export class RpcBusyError extends RpcError {}

type CacheEntry = { at: number; value: unknown };
const cache = new Map<string, CacheEntry>();

export async function rpc<T>(method: string, params: unknown[] | Record<string, unknown>, opts: { url?: string; ttlS?: number; timeoutMs?: number } = {}): Promise<T> {
  const url = opts.url ?? MAINNET;
  const key = `${url}|${method}|${JSON.stringify(params)}`;
  const hit = cache.get(key);
  if (opts.ttlS && hit && Date.now() - hit.at < opts.ttlS * 1000) return hit.value as T;

  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
      cache: "no-store",
      signal: AbortSignal.timeout(opts.timeoutMs ?? 12_000),
    });
  } catch (err) {
    console.error(`[rpc] ${method} not reachable:`, err instanceof Error ? err.message : err);
    throw new RpcError("Solana RPC is not reachable.");
  }
  if (res.status === 429) {
    console.error(`[rpc] ${method} rate limited (429)`);
    throw new RpcBusyError("Solana RPC is busy (rate limited). Try again in a minute.");
  }
  if (!res.ok) {
    // Status only: the RPC URL can contain an API key, so it is never logged.
    console.error(`[rpc] ${method} HTTP ${res.status}`);
    throw new RpcError(`Solana RPC error (${res.status}).`);
  }
  const body = (await res.json()) as { result?: T; error?: { code?: number; message?: string } };
  if (body.error?.code === 429 || body.error?.code === -32429) {
    console.error(`[rpc] ${method} rate limited (${body.error.code})`);
    throw new RpcBusyError("Solana RPC is busy (rate limited). Try again in a minute.");
  }
  if (body.error) {
    // Provider details stay in the server log; callers get a plain message.
    console.error(`[rpc] ${method} failed:`, body.error.message ?? "unknown error");
    throw new RpcError("Solana RPC could not answer this request.");
  }
  if (opts.ttlS) {
    if (cache.size > 2000) cache.clear();
    cache.set(key, { at: Date.now(), value: body.result });
  }
  return body.result as T;
}

export async function getSolBalanceLamports(owner: string): Promise<number> {
  const r = await rpc<{ value: number }>("getBalance", [owner, { commitment: "confirmed" }], { ttlS: 30 });
  return r.value;
}

export async function getWalletTokens(owner: string): Promise<Holding[]> {
  const cfg = { encoding: "jsonParsed", commitment: "confirmed" };
  const [classic, t22] = await Promise.all([
    rpc<{ value: ParsedTokenAccount[] }>("getTokenAccountsByOwner", [owner, { programId: TOKEN_PROGRAM }, cfg], { ttlS: 60 }),
    rpc<{ value: ParsedTokenAccount[] }>("getTokenAccountsByOwner", [owner, { programId: TOKEN_2022_PROGRAM }, cfg], { ttlS: 60 }),
  ]);
  return [...parseTokenAccounts(classic.value ?? [], "token"), ...parseTokenAccounts(t22.value ?? [], "token-2022")];
}

/**
 * All NFTs (including compressed NFTs) via the DAS API. Only RPC providers with DAS support
 * (for example Helius) answer this; the public endpoint does not, and then this returns null.
 */
export async function getNftAssets(owner: string): Promise<DasAsset[] | null> {
  try {
    const r = await rpc<{ items?: DasAsset[] }>(
      "getAssetsByOwner",
      { ownerAddress: owner, page: 1, limit: 1000, options: { showUnverifiedCollections: true, showCollectionMetadata: true, showFungible: false } },
      { ttlS: 120 },
    );
    return r.items ?? [];
  } catch {
    return null;
  }
}
