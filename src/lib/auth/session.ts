import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { isSolanaAddress } from "@/lib/solana/address";

/**
 * Wallet sessions: after a wallet signs our sign-in message we set an HttpOnly cookie
 * that holds the wallet address and an expiry, signed with HMAC-SHA256.
 * No database row is needed to read a session.
 */

export const SESSION_COOKIE = "gs_session";
const SESSION_DAYS = 7;

const configured = process.env.GUMSHOE_SESSION_SECRET?.trim() ?? "";
// Local development without a secret gets a random one per server start (sessions reset on restart).
// It lives on globalThis because Next.js loads route handlers and pages as separate module copies.
const g = globalThis as typeof globalThis & { __gumshoeDevSecret?: string };
g.__gumshoeDevSecret ??= randomBytes(32).toString("hex");
const devSecret = g.__gumshoeDevSecret;

export function sessionSecretReady(): boolean {
  return configured.length >= 32 || process.env.NODE_ENV !== "production";
}

function secret(): string {
  if (configured.length >= 32) return configured;
  if (process.env.NODE_ENV !== "production") return devSecret;
  throw new Error("GUMSHOE_SESSION_SECRET is missing or shorter than 32 characters.");
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function createSessionToken(wallet: string, now = Date.now()): string {
  const payload = Buffer.from(JSON.stringify({ w: wallet, exp: now + SESSION_DAYS * 86_400_000 })).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function readSessionToken(token: string | undefined, now = Date.now()): string | null {
  if (!token) return null;
  const [payload, mac] = token.split(".");
  if (!payload || !mac) return null;
  let expected: string;
  try {
    expected = sign(payload);
  } catch {
    return null;
  }
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { w?: unknown; exp?: unknown };
    if (typeof data.w !== "string" || typeof data.exp !== "number") return null;
    if (data.exp <= now || !isSolanaAddress(data.w)) return null;
    return data.w;
  } catch {
    return null;
  }
}

/**
 * Code added to a shared report link (?s=...). Anyone who opens a link with a valid code sees
 * that token's risk check without signing in. Signed with the server secret, so it cannot be
 * made up for other tokens.
 */
export function shareCode(address: string): string | null {
  try {
    return sign(`share:${address}`).slice(0, 16);
  } catch {
    return null;
  }
}

export function isShareCode(address: string, code: string | undefined): boolean {
  if (!code) return false;
  const expected = shareCode(address);
  if (!expected) return false;
  const a = Buffer.from(code);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Wallet address of the signed-in visitor, or null. */
export async function currentWallet(): Promise<string | null> {
  const jar = await cookies();
  return readSessionToken(jar.get(SESSION_COOKIE)?.value);
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: SESSION_DAYS * 86_400,
};

/** Hashed client IP, so raw IP addresses are never stored. */
export async function visitorId(): Promise<string> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const salt = configured.length >= 32 ? configured : process.env.NODE_ENV !== "production" ? devSecret : "gumshoe-ip-salt";
  return createHash("sha256").update(`${salt}|ip|${ip}`).digest("base64url").slice(0, 24);
}

/** Rejects state-changing requests that come from another site. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === (req.headers.get("x-forwarded-host") || req.headers.get("host"));
  } catch {
    return false;
  }
}
