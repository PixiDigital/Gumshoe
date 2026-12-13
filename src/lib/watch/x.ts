import "server-only";
import { createHmac, randomBytes } from "node:crypto";
import { kv } from "@/lib/kv";
import { siteUrl } from "@/lib/site";
import type { WatchEvent } from "./store";

/**
 * Posts the strongest findings to Gumshoe's X account. Off unless the site owner sets
 * X_POST_ALERTS=on together with the four keys of the account (X_API_KEY, X_API_SECRET,
 * X_ACCESS_TOKEN, X_ACCESS_SECRET). Posts are capped per day and never call anyone guilty.
 */

const KEYS = {
  key: process.env.X_API_KEY ?? "",
  secret: process.env.X_API_SECRET ?? "",
  token: process.env.X_ACCESS_TOKEN ?? "",
  tokenSecret: process.env.X_ACCESS_SECRET ?? "",
};
const MAX_PER_DAY = 8;

export const xReady = () => process.env.X_POST_ALERTS === "on" && Object.values(KEYS).every(Boolean);

/** Only the clearest cases go public. */
export function worthPosting(e: WatchEvent): boolean {
  if (e.kind === "tvl_drop") return true;
  return e.kind === "suspect" && e.score >= 10 && e.outUsd >= 100_000;
}

const pct = (s: string) => encodeURIComponent(s).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);

function oauthHeader(method: string, url: string): string {
  const params: Record<string, string> = {
    oauth_consumer_key: KEYS.key,
    oauth_nonce: randomBytes(16).toString("hex"),
    oauth_signature_method: "HMAC-SHA1",
    oauth_timestamp: String(Math.floor(Date.now() / 1000)),
    oauth_token: KEYS.token,
    oauth_version: "1.0",
  };
  const paramString = Object.keys(params)
    .sort()
    .map((k) => `${pct(k)}=${pct(params[k])}`)
    .join("&");
  const base = [method, pct(url), pct(paramString)].join("&");
  const signature = createHmac("sha1", `${pct(KEYS.secret)}&${pct(KEYS.tokenSecret)}`).update(base).digest("base64");
  return "OAuth " + Object.entries({ ...params, oauth_signature: signature }).map(([k, v]) => `${pct(k)}="${pct(v)}"`).join(", ");
}

export function postText(e: WatchEvent): string {
  const short = e.signer ? `${e.signer.slice(0, 4)}…${e.signer.slice(-4)}` : "";
  const link = e.signer ? `${siteUrl()}/trace?q=${e.signer}&mode=wallet` : `${siteUrl()}/watch`;
  const what = e.kind === "tvl_drop" ? e.reasons[0] : `unusual activity: ${e.reasons.slice(0, 3).join(", ")}`;
  const text = `Gumshoe flagged ${e.projectName} on Solana: ${what}.${short ? ` Wallet ${short}.` : ""} A signal to check, not proof. Follow the money: ${link}`;
  return text.length > 280 ? `${text.slice(0, 277)}…` : text;
}

export async function postToX(e: WatchEvent): Promise<boolean> {
  if (!xReady() || !worthPosting(e)) return false;
  const day = `watch:x:v1:${new Date().toISOString().slice(0, 10)}`;
  const n = await kv.incrBy(day, 1);
  if (n === 1) await kv.expire(day, 2 * 86_400);
  if (n > MAX_PER_DAY) return false;
  const url = "https://api.x.com/2/tweets";
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { Authorization: oauthHeader("POST", url), "Content-Type": "application/json" },
      body: JSON.stringify({ text: postText(e) }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error("[x] post failed", res.status);
    return res.ok;
  } catch (err) {
    console.error("[x] post failed", err instanceof Error ? err.message : err);
    return false;
  }
}
