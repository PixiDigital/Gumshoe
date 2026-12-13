import "server-only";
import { kv } from "@/lib/kv";

/**
 * What Gumshoe watches and who wants to hear about it, kept in KV.
 *
 * - watched projects: Solana addresses (programs, tokens or vaults) checked by the monitor;
 * - events: what the monitor found, a public feed plus one per project;
 * - subscriptions: Telegram chats with their own rules per project.
 */

export type Level = "Very suspicious" | "Suspicious" | "Worth a look";
export type EventKind = "suspect" | "big_move" | "tvl_drop";

export interface WatchEvent {
  id: string;
  kind: EventKind;
  /** A Solana address, or "llama:<slug>" for a project known only from the TVL list. */
  project: string;
  projectName: string;
  time: number;
  level: Level | "Big move" | "TVL drop";
  score: number;
  reasons: string[];
  signer: string | null;
  signature: string | null;
  movedUsd: number;
  gainUsd: number;
  outUsd: number;
}

export interface Watched {
  address: string;
  name: string;
  kind: "program" | "token" | "account";
  addedAt: number;
  addedBy: "gumshoe" | "visitor";
  lastSig: string | null;
  lastRun: number | null;
  lastRead: number;
  lastEventAt: number | null;
  events24h: number;
}

export interface Rules {
  /** Alert on a suspicious wallet from this score up (3, 6 or 10). 0 turns it off. */
  minScore: number;
  /** Alert on any single transaction that moves at least this much. 0 turns it off. */
  minUsd: number;
  /** One summary a day at 08:00 UTC. */
  daily: boolean;
}

export interface Subscription {
  chatId: string;
  project: string;
  projectName: string;
  rules: Rules;
  createdAt: number;
}

export const LIMITS = { watched: 60, subsPerChat: 20, feed: 200, projectFeed: 60 } as const;

const K = {
  watched: "watch:set:v1",
  project: (a: string) => `watch:p:v1:${a}`,
  feed: "watch:feed:v1",
  projectFeed: (p: string) => `watch:feed:v1:${p}`,
  subsOf: (p: string) => `watch:subs:v1:${p}`,
  sub: (chat: string, p: string) => `watch:sub:v1:${chat}:${p}`,
  chat: (chat: string) => `watch:chat:v1:${chat}`,
  chats: "watch:chats:v1",
  link: (code: string) => `watch:link:v1:${code}`,
  seen: (p: string, who: string) => `watch:seen:v1:${p}:${who}`,
};

async function getJson<T>(key: string): Promise<T | null> {
  const raw = await kv.get(key).catch(() => null);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

const setJson = (key: string, value: unknown, ttl?: number) => kv.set(key, JSON.stringify(value), ttl);

/* ---------- watched projects ---------- */

export async function watchedList(): Promise<Watched[]> {
  const addrs = await kv.smembers(K.watched).catch((): string[] => []);
  const items = await Promise.all(addrs.map((a) => getJson<Watched>(K.project(a))));
  return items.filter((w): w is Watched => w !== null);
}

export async function getWatched(address: string): Promise<Watched | null> {
  return getJson<Watched>(K.project(address));
}

/** Adds a project to the watch list. Returns false when the list is full. */
export async function addWatched(w: Pick<Watched, "address" | "name" | "kind" | "addedBy">): Promise<{ added: boolean; full: boolean }> {
  if (await kv.sismember(K.watched, w.address)) return { added: false, full: false };
  if ((await kv.scard(K.watched)) >= LIMITS.watched) return { added: false, full: true };
  await setJson(K.project(w.address), { ...w, addedAt: Date.now(), lastSig: null, lastRun: null, lastRead: 0, lastEventAt: null, events24h: 0 } satisfies Watched);
  await kv.sadd(K.watched, w.address);
  return { added: true, full: false };
}

export async function saveWatched(w: Watched): Promise<void> {
  await setJson(K.project(w.address), w);
}

/* ---------- events ---------- */

export async function pushEvent(e: WatchEvent): Promise<void> {
  const json = JSON.stringify(e);
  await kv.lpushCapped(K.feed, json, LIMITS.feed);
  await kv.lpushCapped(K.projectFeed(e.project), json, LIMITS.projectFeed);
}

export async function feed(project?: string, count = 50): Promise<WatchEvent[]> {
  const raw = await kv.lrange(project ? K.projectFeed(project) : K.feed, 0, count - 1).catch((): string[] => []);
  return raw.flatMap((r) => {
    try {
      return [JSON.parse(r) as WatchEvent];
    } catch {
      return [];
    }
  });
}

/**
 * Whether this finding is new enough to report: the same wallet on the same project is
 * reported again only when its level goes up, or after six hours.
 */
export async function firstReport(project: string, who: string, score: number): Promise<boolean> {
  const key = K.seen(project, who);
  const prev = Number((await kv.get(key).catch(() => null)) ?? -1);
  if (prev >= score) return false;
  await kv.set(key, String(score), 6 * 3600);
  return true;
}

/* ---------- subscriptions ---------- */

export interface LinkRequest {
  project: string;
  projectName: string;
  rules: Rules;
}

/** A one-time code that the Telegram bot exchanges for a subscription (valid one hour). */
export async function createLink(req: LinkRequest, code: string): Promise<void> {
  await setJson(K.link(code), req, 3600);
}

export async function takeLink(code: string): Promise<LinkRequest | null> {
  const req = await getJson<LinkRequest>(K.link(code));
  if (req) await kv.del(K.link(code));
  return req;
}

export async function subscribe(chatId: string, req: LinkRequest): Promise<{ ok: boolean; full: boolean }> {
  const mine = await kv.smembers(K.chat(chatId)).catch((): string[] => []);
  if (!mine.includes(req.project) && mine.length >= LIMITS.subsPerChat) return { ok: false, full: true };
  await setJson(K.sub(chatId, req.project), { chatId, ...req, createdAt: Date.now() } satisfies Subscription);
  await kv.sadd(K.chat(chatId), req.project);
  await kv.sadd(K.subsOf(req.project), chatId);
  await kv.sadd(K.chats, chatId);
  return { ok: true, full: false };
}

export async function unsubscribe(chatId: string, project: string): Promise<boolean> {
  await kv.del(K.sub(chatId, project));
  await kv.srem(K.subsOf(project), chatId);
  return kv.srem(K.chat(chatId), project);
}

export async function subscriptionsOfChat(chatId: string): Promise<Subscription[]> {
  const projects = await kv.smembers(K.chat(chatId)).catch((): string[] => []);
  const subs = await Promise.all(projects.map((p) => getJson<Subscription>(K.sub(chatId, p))));
  return subs.filter((s): s is Subscription => s !== null);
}

export async function subscriptionsOfProject(project: string): Promise<Subscription[]> {
  const chats = await kv.smembers(K.subsOf(project)).catch((): string[] => []);
  const subs = await Promise.all(chats.map((c) => getJson<Subscription>(K.sub(c, project))));
  return subs.filter((s): s is Subscription => s !== null);
}

export async function allChats(): Promise<string[]> {
  return kv.smembers(K.chats).catch((): string[] => []);
}

/** Does this event match a subscriber's own rules? A TVL drop always does. */
export function matches(rules: Rules, e: WatchEvent): boolean {
  if (e.kind === "tvl_drop") return true;
  if (e.kind === "suspect" && rules.minScore > 0 && e.score >= rules.minScore) return true;
  return rules.minUsd > 0 && e.movedUsd >= rules.minUsd;
}

export const LEVEL_SCORE: Record<Level, number> = { "Worth a look": 3, Suspicious: 6, "Very suspicious": 10 };
