import "server-only";
import { kv } from "@/lib/kv";
import { levelOf } from "@/lib/trace/detect";
import { checkProject } from "@/lib/trace/engine";
import { labelFor } from "@/lib/trace/labels";
import { listProjects, PROGRAMS, tvlDrops, type Project } from "./projects";
import {
  addWatched,
  allChats,
  feed,
  firstReport,
  matches,
  pushEvent,
  saveWatched,
  subscriptionsOfChat,
  subscriptionsOfProject,
  watchedList,
  type WatchEvent,
  type Watched,
} from "./store";
import { alertText, dailyText, sendTelegram } from "./telegram";
import { postToX } from "./x";

/**
 * The monitor: Gumshoe looking at projects on its own. Run by a Vercel Schedule every
 * minute (and nudged by visitors of /watch). Each run checks the projects that waited the
 * longest, reads only what is new since their last check, and reports what looks wrong.
 */

const RUN_MS = 50_000;
const PER_PROJECT_MS = 9_000;
const CONCURRENT = 3;
const BIG_MOVE_USD = 1_000_000;
/** Transactions read per project per check. Each is one RPC call: this is the main cost. */
const READ_PER_CHECK = Math.min(60, Math.max(4, Number(process.env.WATCH_TX_PER_CHECK) || 12));

export interface RunSummary {
  skipped?: "busy";
  checked: string[];
  events: number;
  sent: number;
  posted: number;
  ms: number;
}

function nameOf(address: string, projects: Project[]): string {
  for (const [slug, list] of Object.entries(PROGRAMS)) {
    if (list.includes(address)) return projects.find((p) => p.slug === slug)?.name ?? labelFor(address)?.name ?? slug;
  }
  return labelFor(address)?.name ?? `${address.slice(0, 4)}…${address.slice(-4)}`;
}

/** The first time, watch every project whose program Gumshoe knows. */
async function seed(projects: Project[]): Promise<void> {
  if (!(await kv.setNx("watch:seeded:v1", "1", 365 * 86_400))) return;
  for (const [slug, list] of Object.entries(PROGRAMS)) {
    const name = projects.find((p) => p.slug === slug)?.name ?? slug;
    await addWatched({ address: list[0], name, kind: "program", addedBy: "gumshoe" });
  }
}

async function deliver(e: WatchEvent, counts: { sent: number; posted: number }): Promise<void> {
  await pushEvent(e);
  const subs = await subscriptionsOfProject(e.project);
  for (const s of subs) if (matches(s.rules, e) && (await sendTelegram(s.chatId, alertText(e)))) counts.sent++;
  if (await postToX(e)) counts.posted++;
}

async function checkOne(w: Watched, projects: Project[], counts: { sent: number; posted: number }): Promise<number> {
  const r = await checkProject(w.address, w.lastSig, { budgetMs: PER_PROJECT_MS, maxRead: READ_PER_CHECK });
  const now = Math.floor(Date.now() / 1000);
  const name = w.name || nameOf(w.address, projects);
  const events: WatchEvent[] = [];
  const reported = new Set<string>();
  for (const s of r.signers) {
    if (s.score < 3) continue;
    if (!(await firstReport(w.address, s.address, s.score))) continue;
    const top = r.txs.filter((t) => t.signer === s.address).sort((a, b) => b.score - a.score || b.movedUsd - a.movedUsd)[0];
    reported.add(s.address);
    events.push({
      id: `${w.address}:${s.address}:${now}`,
      kind: "suspect",
      project: w.address,
      projectName: name,
      time: s.lastTime ?? now,
      level: levelOf(s.score),
      score: s.score,
      reasons: s.reasons,
      signer: s.address,
      signature: top?.signature ?? null,
      movedUsd: top?.movedUsd ?? 0,
      gainUsd: s.gainUsd,
      outUsd: top?.outUsd ?? 0,
    });
  }
  for (const t of r.txs) {
    if (t.movedUsd < BIG_MOVE_USD || !t.signer || reported.has(t.signer)) continue;
    if (!(await firstReport(w.address, `big:${t.signer}`, 1))) continue;
    reported.add(t.signer);
    events.push({ id: `${w.address}:${t.signature}`, kind: "big_move", project: w.address, projectName: name, time: t.time ?? now, level: "Big move", score: t.score, reasons: t.reasons.filter((x) => x !== "failed"), signer: t.signer, signature: t.signature, movedUsd: t.movedUsd, gainUsd: t.gainUsd, outUsd: t.outUsd });
  }
  for (const e of events) await deliver(e, counts);
  const dayAgo = Date.now() - 86_400_000;
  await saveWatched({
    ...w,
    name,
    lastSig: r.newest,
    lastRun: Date.now(),
    lastRead: r.read,
    lastEventAt: events.length ? Date.now() : w.lastEventAt,
    events24h: events.length + (w.lastEventAt && w.lastEventAt > dayAgo ? w.events24h : 0),
  });
  return events.length;
}

export async function runMonitor(opts: { budgetMs?: number } = {}): Promise<RunSummary> {
  const started = Date.now();
  const budget = opts.budgetMs ?? RUN_MS;
  const counts = { sent: 0, posted: 0 };
  if (!(await kv.setNx("watch:lock:v1", "1", Math.ceil(budget / 1000) + 5))) return { skipped: "busy", checked: [], events: 0, sent: 0, posted: 0, ms: 0 };
  let events = 0;
  const checked: string[] = [];
  try {
    const { projects } = await listProjects();
    await seed(projects);

    for (const p of tvlDrops(projects)) {
      const project = p.programs[0] ?? `llama:${p.slug}`;
      if (!(await firstReport(project, "tvl", 1))) continue;
      events++;
      await deliver({ id: `${project}:tvl:${started}`, kind: "tvl_drop", project, projectName: p.name, time: Math.floor(started / 1000), level: "TVL drop", score: 0, reasons: [p.drop, `now $${Math.round(p.tvl).toLocaleString("en-US")}`], signer: null, signature: null, movedUsd: 0, gainUsd: 0, outUsd: 0 }, counts);
    }

    const queue = (await watchedList()).sort((a, b) => (a.lastRun ?? 0) - (b.lastRun ?? 0));
    const worker = async () => {
      while (queue.length && Date.now() - started < budget - PER_PROJECT_MS - 2_000) {
        const w = queue.shift()!;
        try {
          events += await checkOne(w, projects, counts);
          checked.push(w.address);
        } catch (err) {
          console.error("[watch] check failed", w.address, err instanceof Error ? err.message : err);
        }
      }
    };
    await Promise.all(Array.from({ length: CONCURRENT }, worker));
  } finally {
    await kv.del("watch:lock:v1");
  }
  return { checked, events, ...counts, ms: Date.now() - started };
}

/** Once a day: a short report for every subscription that asked for one. */
export async function runDaily(): Promise<{ sent: number }> {
  if (!(await kv.setNx(`watch:daily:v1:${new Date().toISOString().slice(0, 10)}`, "1", 2 * 86_400))) return { sent: 0 };
  const since = Math.floor(Date.now() / 1000) - 86_400;
  let sent = 0;
  for (const chat of await allChats()) {
    for (const s of await subscriptionsOfChat(chat)) {
      if (!s.rules.daily) continue;
      const events = (await feed(s.project, 60)).filter((e) => e.time >= since && matches(s.rules, e));
      if (await sendTelegram(chat, dailyText(s.projectName, events))) sent++;
    }
  }
  return { sent };
}
