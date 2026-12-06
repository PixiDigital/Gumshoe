import "server-only";
import { kv, kvIsPersistent } from "@/lib/kv";

/**
 * Rate limits.
 * - `allow`: in-memory, per server instance. Cheap, used for cached read-only data routes.
 * - `allowShared`: the same in-memory check first, then a counter in Redis shared by all
 *   instances. Used where a request costs credits, money (chat) or an uncached data call.
 * For stronger protection, add a Vercel Firewall rate-limit rule as well.
 */
const hits = new Map<string, number[]>();

/**
 * Rate limit that holds across server instances and restarts (fixed window in Redis).
 * Without a persistent store, or if the store fails, it falls back to the in-memory limit.
 */
export async function allowShared(key: string, limit: number, windowMs = 60_000): Promise<boolean> {
  if (!allow(key, limit, windowMs)) return false;
  if (!kvIsPersistent) return true;
  try {
    const bucket = `rl:${key}:${Math.floor(Date.now() / windowMs)}`;
    const n = await kv.incrBy(bucket, 1);
    if (n === 1) await kv.expire(bucket, Math.ceil(windowMs / 1000) + 5);
    return n <= limit;
  } catch (err) {
    console.error("[rate-limit] store unavailable:", err instanceof Error ? err.message : err);
    return true;
  }
}

export function clientKey(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return fwd?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

/** Returns true if the request is allowed within the window (default: one minute). */
export function allow(key: string, limit: number, windowMs = 60_000): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (!v.some((t) => now - t < 86_400_000)) hits.delete(k);
  }
  return true;
}
