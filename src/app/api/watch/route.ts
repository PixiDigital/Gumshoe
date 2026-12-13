import { after } from "next/server";
import { sameOrigin } from "@/lib/auth/session";
import { kv } from "@/lib/kv";
import { allowShared, clientKey } from "@/lib/rate-limit";
import { isSolanaAddress } from "@/lib/solana/address";
import { accountKind } from "@/lib/trace/engine";
import { labelFor } from "@/lib/trace/labels";
import { runMonitor } from "@/lib/watch/monitor";
import { listProjects } from "@/lib/watch/projects";
import { addWatched, feed, getWatched, watchedList } from "@/lib/watch/store";
import { telegramReady } from "@/lib/watch/telegram";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * GET /api/watch: the live project list, what Gumshoe watches and the latest findings.
 * ?project=<address> narrows the findings to one project.
 * The schedule runs the monitor every minute; a visit also nudges it when it has been quiet
 * for two minutes (for example before the schedule is set up), at most once a minute.
 */
export async function GET(req: Request) {
  if (!(await allowShared(`watch:get:${clientKey(req)}`, 30))) return Response.json({ error: "Too many requests." }, { status: 429, headers: NO_STORE });
  const project = new URL(req.url).searchParams.get("project");
  const one = project && (isSolanaAddress(project) || /^llama:[a-z0-9-]{1,80}$/.test(project)) ? project : null;
  const [{ projects, updatedAt }, watched, events] = await Promise.all([listProjects(), watchedList(), feed(one ?? undefined, 60)]);
  const lastRun = Math.max(0, ...watched.map((w) => w.lastRun ?? 0));
  if (Date.now() - lastRun > 120_000 && (await kv.setNx("watch:nudge:v1", "1", 60))) after(() => runMonitor({ budgetMs: 40_000 }).catch(() => undefined));
  return Response.json({ projects, updatedAt, watched, events, lastRun: lastRun || null, telegram: telegramReady() }, { headers: NO_STORE });
}

/** POST /api/watch { address, name? }: anyone can add a project (program, token or vault) to watch. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "Bad origin." }, { status: 403, headers: NO_STORE });
  if (!(await allowShared(`watch:add:${clientKey(req)}`, 10, 86_400_000))) return Response.json({ error: "You added 10 projects today. Try again tomorrow." }, { status: 429, headers: NO_STORE });
  const body = (await req.json().catch(() => null)) as { address?: unknown; name?: unknown } | null;
  const address = typeof body?.address === "string" ? body.address.trim() : "";
  if (!isSolanaAddress(address)) return Response.json({ error: "Paste the Solana address of the project: its program, token or vault." }, { status: 400, headers: NO_STORE });
  if (await getWatched(address)) return Response.json({ ok: true, already: true }, { headers: NO_STORE });
  const label = labelFor(address);
  if (label?.kind === "exchange") return Response.json({ error: "That is an exchange wallet, not a project." }, { status: 400, headers: NO_STORE });
  const raw = typeof body?.name === "string" ? body.name.replace(/[^\p{L}\p{N} .\-_'()]/gu, "").trim().slice(0, 40) : "";
  const kind = await accountKind(address).catch(() => "account" as const);
  const name = label?.name ?? (raw || `${address.slice(0, 4)}…${address.slice(-4)}`);
  const r = await addWatched({ address, name, kind, addedBy: "visitor" });
  if (r.full) return Response.json({ error: "Gumshoe watches as many projects as it can right now. Scan this one by hand meanwhile." }, { status: 409, headers: NO_STORE });
  return Response.json({ ok: true, name, kind }, { headers: NO_STORE });
}
