import "server-only";

/**
 * Tiny key-value store used for sign-in nonces, free-check counters and credit balances.
 *
 * - With UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN (or the Vercel KV names
 *   KV_REST_API_URL + KV_REST_API_TOKEN) it talks to Redis over its REST API.
 * - Without them it falls back to process memory. That is fine for local development,
 *   but data resets on restart and is not shared between serverless instances.
 */

type Cmd = (string | number)[];

const REST_URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || "";
const REST_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || "";

export const kvIsPersistent = Boolean(REST_URL && REST_TOKEN);

async function rest(cmd: Cmd): Promise<unknown> {
  const res = await fetch(REST_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${REST_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmd.map(String)),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`KV request failed (${res.status})`);
  const body = (await res.json()) as { result?: unknown; error?: string };
  if (body.error) throw new Error("KV command failed");
  return body.result;
}

/* ---------- memory fallback ---------- */

type Entry = { v: string | Set<string> | string[]; exp: number | null };
// Shared through globalThis: Next.js can load route handlers and pages as separate module copies.
const g = globalThis as typeof globalThis & { __gumshoeKv?: Map<string, Entry> };
g.__gumshoeKv ??= new Map<string, Entry>();
const mem = g.__gumshoeKv;

function live(key: string): Entry | undefined {
  const e = mem.get(key);
  if (!e) return undefined;
  if (e.exp !== null && e.exp <= Date.now()) {
    mem.delete(key);
    return undefined;
  }
  return e;
}

function memCmd(cmd: Cmd): unknown {
  const [op, key, ...rest] = cmd.map(String);
  const now = Date.now();
  switch (op.toUpperCase()) {
    case "GET": {
      const e = live(key);
      return e && typeof e.v === "string" ? e.v : null;
    }
    case "SET": {
      let exp: number | null = null;
      let nx = false;
      for (let i = 1; i < rest.length; i++) {
        if (rest[i].toUpperCase() === "EX") exp = now + Number(rest[++i]) * 1000;
        else if (rest[i].toUpperCase() === "NX") nx = true;
      }
      if (nx && live(key)) return null;
      mem.set(key, { v: rest[0], exp });
      return "OK";
    }
    case "DEL":
      return live(key) ? (mem.delete(key), 1) : 0;
    case "INCRBY": {
      const e = live(key);
      const next = (e && typeof e.v === "string" ? Number(e.v) : 0) + Number(rest[0]);
      mem.set(key, { v: String(next), exp: e?.exp ?? null });
      return next;
    }
    case "EXPIRE": {
      const e = live(key);
      if (!e) return 0;
      e.exp = now + Number(rest[0]) * 1000;
      return 1;
    }
    case "SADD": {
      const e = live(key);
      const set = e && e.v instanceof Set ? e.v : new Set<string>();
      let added = 0;
      for (const m of rest) {
        if (!set.has(m)) {
          set.add(m);
          added++;
        }
      }
      mem.set(key, { v: set, exp: e?.exp ?? null });
      return added;
    }
    case "SREM": {
      const e = live(key);
      if (!e || !(e.v instanceof Set)) return 0;
      let removed = 0;
      for (const m of rest) if (e.v.delete(m)) removed++;
      return removed;
    }
    case "SISMEMBER": {
      const e = live(key);
      return e && e.v instanceof Set && e.v.has(rest[0]) ? 1 : 0;
    }
    case "SCARD": {
      const e = live(key);
      return e && e.v instanceof Set ? e.v.size : 0;
    }
    case "SMEMBERS": {
      const e = live(key);
      return e && e.v instanceof Set ? [...e.v] : [];
    }
    case "LPUSH": {
      const e = live(key);
      const list = e && Array.isArray(e.v) ? e.v : [];
      for (const m of rest) list.unshift(m);
      mem.set(key, { v: list, exp: e?.exp ?? null });
      return list.length;
    }
    case "LRANGE": {
      const e = live(key);
      if (!e || !Array.isArray(e.v)) return [];
      const start = Number(rest[0]);
      const stop = Number(rest[1]);
      return e.v.slice(start, stop === -1 ? undefined : stop + 1);
    }
    case "LTRIM": {
      const e = live(key);
      if (!e || !Array.isArray(e.v)) return "OK";
      const stop = Number(rest[1]);
      e.v = e.v.slice(Number(rest[0]), stop === -1 ? undefined : stop + 1);
      return "OK";
    }
    default:
      throw new Error(`Unsupported KV command ${op}`);
  }
}

async function run(cmd: Cmd): Promise<unknown> {
  if (kvIsPersistent) return rest(cmd);
  if (mem.size > 20_000) for (const k of [...mem.keys()]) live(k);
  return memCmd(cmd);
}

export const kv = {
  async get(key: string): Promise<string | null> {
    const r = await run(["GET", key]);
    return r === null || r === undefined ? null : String(r);
  },
  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    await run(ttlSeconds ? ["SET", key, value, "EX", ttlSeconds] : ["SET", key, value]);
  },
  /** Sets only if the key does not exist yet. Returns true when this call created it. */
  async setNx(key: string, value: string, ttlSeconds: number): Promise<boolean> {
    return (await run(["SET", key, value, "EX", ttlSeconds, "NX"])) === "OK";
  },
  /** Deletes the key. Returns true if it existed (use it to consume one-time values). */
  async del(key: string): Promise<boolean> {
    return Number(await run(["DEL", key])) === 1;
  },
  async incrBy(key: string, by: number): Promise<number> {
    return Number(await run(["INCRBY", key, by]));
  },
  async expire(key: string, ttlSeconds: number): Promise<void> {
    await run(["EXPIRE", key, ttlSeconds]);
  },
  async sadd(key: string, member: string): Promise<boolean> {
    return Number(await run(["SADD", key, member])) === 1;
  },
  async srem(key: string, member: string): Promise<boolean> {
    return Number(await run(["SREM", key, member])) === 1;
  },
  async sismember(key: string, member: string): Promise<boolean> {
    return Number(await run(["SISMEMBER", key, member])) === 1;
  },
  async scard(key: string): Promise<number> {
    return Number(await run(["SCARD", key]));
  },
  async smembers(key: string): Promise<string[]> {
    const r = await run(["SMEMBERS", key]);
    return Array.isArray(r) ? r.map(String) : [];
  },
  /** Adds to the front of a list and keeps at most `keep` items. */
  async lpushCapped(key: string, value: string, keep: number): Promise<void> {
    await run(["LPUSH", key, value]);
    await run(["LTRIM", key, 0, keep - 1]);
  },
  async lrange(key: string, start: number, stop: number): Promise<string[]> {
    const r = await run(["LRANGE", key, start, stop]);
    return Array.isArray(r) ? r.map(String) : [];
  },
};
