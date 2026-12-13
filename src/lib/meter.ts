import "server-only";
import { kv } from "@/lib/kv";

/**
 * Free checks and paid credits.
 *
 * - Browsing the site is free. Without a wallet, a visitor gets GUEST_FREE_PER_DAY checks per day,
 *   counted against a hashed IP. A connected wallet gets FREE_PER_DAY checks per day.
 *   Checking the same token again the same day is free.
 * - All visitors without a wallet share GUEST_GLOBAL_CAP checks per day, so rotating IPs
 *   (VPNs) cannot run up unlimited checks.
 * - A wallet that bought any check pack is on the paid plan (wallet scans unlocked).
 * - A signed-in wallet that used its free checks spends 1 credit per new token.
 * - Free checks from one IP are capped at IP_FREE_CAP per day, so making new wallets
 *   does not give unlimited free checks.
 */

export const FREE_PER_DAY = 5;
export const IP_FREE_CAP = 15;
export const GUEST_FREE_PER_DAY = 3;
export const GUEST_GLOBAL_CAP = 500;
const DAY_TTL_S = 2 * 86_400;

function day(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

const k = {
  seen: (id: string) => `seen:${day()}:${id}`,
  free: (id: string) => `free:${day()}:${id}`,
  ipFree: (ip: string) => `ipfree:${day()}:${ip}`,
  guest: (ip: string) => `guestfree:${day()}:${ip}`,
  guestAll: () => `guestfree:${day()}:all`,
  credits: (wallet: string) => `credits:${wallet}`,
  paid: (wallet: string) => `paid:${wallet}`,
};

export type Viewer = { wallet: string | null; ip: string };

export type MeterResult =
  | { ok: true; via: "repeat" | "free" | "credit"; freeLeft: number; credits: number }
  | { ok: false; reason: "sign_in" | "no_credits"; freeLeft: 0; credits: number };

/** True once the wallet has bought any check pack. */
export async function isPaid(wallet: string | null): Promise<boolean> {
  if (!wallet) return false;
  return (await kv.get(k.paid(wallet))) === "1";
}

export async function markPaid(wallet: string): Promise<void> {
  await kv.set(k.paid(wallet), "1");
}

export async function getCredits(wallet: string): Promise<number> {
  return Math.max(0, Number((await kv.get(k.credits(wallet))) ?? 0));
}

export async function addCredits(wallet: string, amount: number): Promise<number> {
  return kv.incrBy(k.credits(wallet), amount);
}

/** Spends credits atomically. Returns false (and changes nothing) if the balance is too low. */
export async function spendCredits(wallet: string, amount: number): Promise<boolean> {
  const after = await kv.incrBy(k.credits(wallet), -amount);
  if (after < 0) {
    await kv.incrBy(k.credits(wallet), amount);
    return false;
  }
  return true;
}

/** The key the viewer's checked tokens are stored under: the wallet, or the hashed IP. */
export function viewerId(viewer: Viewer): string {
  return viewer.wallet ?? `ip:${viewer.ip}`;
}

/** Free checks a day for this viewer: fewer without a wallet. */
export function freePerDay(viewer: Viewer): number {
  return viewer.wallet ? FREE_PER_DAY : GUEST_FREE_PER_DAY;
}

async function guestLeft(ip: string): Promise<number> {
  const used = Number((await kv.get(k.guest(ip))) ?? 0);
  const all = Number((await kv.get(k.guestAll())) ?? 0);
  return Math.max(0, Math.min(GUEST_FREE_PER_DAY - used, GUEST_GLOBAL_CAP - all));
}

export async function freeLeft(viewer: Viewer): Promise<number> {
  if (!viewer.wallet) return guestLeft(viewer.ip);
  const id = viewer.wallet;
  const used = Number((await kv.get(k.free(id))) ?? 0);
  const ipUsed = Number((await kv.get(k.ipFree(viewer.ip))) ?? 0);
  return Math.max(0, Math.min(FREE_PER_DAY - used, IP_FREE_CAP - ipUsed));
}

async function bump(key: string): Promise<number> {
  const n = await kv.incrBy(key, 1);
  if (n === 1) await kv.expire(key, DAY_TTL_S);
  return n;
}

/** Records one risk check run and decides whether it is allowed. */
export async function meterTokenView(viewer: Viewer, token: string): Promise<MeterResult> {
  if (!viewer.wallet) return meterGuest(viewer.ip, token);
  const id = viewer.wallet;
  const credits = await getCredits(viewer.wallet);

  if (await kv.sismember(k.seen(id), token)) {
    return { ok: true, via: "repeat", freeLeft: await freeLeft(viewer), credits };
  }

  // Try a free check: count it, and roll back if it went over a limit.
  const used = await bump(k.free(id));
  const ipUsed = await bump(k.ipFree(viewer.ip));
  if (used <= FREE_PER_DAY && ipUsed <= IP_FREE_CAP) {
    await markSeen(id, token);
    return { ok: true, via: "free", freeLeft: Math.max(0, Math.min(FREE_PER_DAY - used, IP_FREE_CAP - ipUsed)), credits };
  }
  await kv.incrBy(k.free(id), -1);
  await kv.incrBy(k.ipFree(viewer.ip), -1);

  if (await spendCredits(viewer.wallet, 1)) {
    await markSeen(id, token);
    return { ok: true, via: "credit", freeLeft: 0, credits: credits - 1 };
  }
  return { ok: false, reason: "no_credits", freeLeft: 0, credits };
}

/** A visitor without a wallet: a few free checks a day per IP, under one shared daily cap. */
async function meterGuest(ip: string, token: string): Promise<MeterResult> {
  const id = `ip:${ip}`;
  if (await kv.sismember(k.seen(id), token)) {
    return { ok: true, via: "repeat", freeLeft: await guestLeft(ip), credits: 0 };
  }
  const used = await bump(k.guest(ip));
  const all = await bump(k.guestAll());
  if (used <= GUEST_FREE_PER_DAY && all <= GUEST_GLOBAL_CAP) {
    await markSeen(id, token);
    return { ok: true, via: "free", freeLeft: Math.max(0, Math.min(GUEST_FREE_PER_DAY - used, GUEST_GLOBAL_CAP - all)), credits: 0 };
  }
  await kv.incrBy(k.guest(ip), -1);
  await kv.incrBy(k.guestAll(), -1);
  return { ok: false, reason: "sign_in", freeLeft: 0, credits: 0 };
}

/** True if this viewer (wallet or hashed IP) already ran the risk check for this token today (reopening is free). */
export async function hasChecked(id: string, token: string): Promise<boolean> {
  return kv.sismember(k.seen(id), token);
}

async function markSeen(id: string, token: string): Promise<void> {
  await kv.sadd(k.seen(id), token);
  await kv.expire(k.seen(id), DAY_TTL_S);
}

/** True if this viewer already unlocked something today (wallet scans use their own keys). */
export async function alreadyUnlocked(viewer: Viewer, key: string): Promise<boolean> {
  const id = viewer.wallet ?? `ip:${viewer.ip}`;
  return kv.sismember(k.seen(id), key);
}

export async function markUnlocked(viewer: Viewer, key: string): Promise<void> {
  await markSeen(viewer.wallet ?? `ip:${viewer.ip}`, key);
}

/**
 * Money traces are free for everyone for now, with or without a wallet, so anyone can follow
 * stolen money. A daily cap per visitor (wallet or hashed IP) and per IP keeps one person from
 * using up the data budget. Opening the same trace again the same day is free.
 */
export const TRACE_PER_DAY = 30;
const TRACE_IP_CAP = 40;

const tk = {
  seen: (id: string) => `traceseen:${day()}:${id}`,
  used: (id: string) => `traceused:${day()}:${id}`,
  ip: (ip: string) => `traceip:${day()}:${ip}`,
};

export type TraceMeter = { ok: true; repeat: boolean; left: number } | { ok: false; left: 0 };

/** Counts one new trace (or lets a repeat through). Call refundTrace if the trace then fails. */
export async function meterTrace(viewer: Viewer, target: string): Promise<TraceMeter> {
  const id = viewerId(viewer);
  if (await kv.sismember(tk.seen(id), target)) {
    const used = Number((await kv.get(tk.used(id))) ?? 0);
    return { ok: true, repeat: true, left: Math.max(0, TRACE_PER_DAY - used) };
  }
  const used = await bump(tk.used(id));
  const ipUsed = viewer.wallet ? await bump(tk.ip(viewer.ip)) : used;
  if (used <= TRACE_PER_DAY && ipUsed <= TRACE_IP_CAP) {
    await kv.sadd(tk.seen(id), target);
    await kv.expire(tk.seen(id), DAY_TTL_S);
    return { ok: true, repeat: false, left: Math.max(0, TRACE_PER_DAY - used) };
  }
  await kv.incrBy(tk.used(id), -1);
  if (viewer.wallet) await kv.incrBy(tk.ip(viewer.ip), -1);
  return { ok: false, left: 0 };
}

export async function refundTrace(viewer: Viewer, target: string): Promise<void> {
  const id = viewerId(viewer);
  await kv.srem(tk.seen(id), target).catch(() => false);
  await kv.incrBy(tk.used(id), -1);
  if (viewer.wallet) await kv.incrBy(tk.ip(viewer.ip), -1);
}
