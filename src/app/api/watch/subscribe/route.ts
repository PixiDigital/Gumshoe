import { randomBytes } from "node:crypto";
import { sameOrigin } from "@/lib/auth/session";
import { allowShared, clientKey } from "@/lib/rate-limit";
import { isSolanaAddress } from "@/lib/solana/address";
import { accountKind } from "@/lib/trace/engine";
import { addWatched, createLink, getWatched, LEVEL_SCORE, type Level } from "@/lib/watch/store";
import { botLink, telegramReady } from "@/lib/watch/telegram";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * POST /api/watch/subscribe { project, projectName, level, minUsd, daily }
 * Returns a Telegram link. Opening it and pressing Start in the bot turns the alerts on.
 * Nothing about the visitor is stored: only the Telegram chat that pressed Start.
 */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "Bad origin." }, { status: 403, headers: NO_STORE });
  if (!telegramReady()) return Response.json({ error: "Telegram alerts are not switched on yet." }, { status: 503, headers: NO_STORE });
  if (!(await allowShared(`watch:sub:${clientKey(req)}`, 20, 3_600_000))) return Response.json({ error: "Too many requests. Try again later." }, { status: 429, headers: NO_STORE });
  const b = (await req.json().catch(() => null)) as { project?: unknown; projectName?: unknown; level?: unknown; minUsd?: unknown; daily?: unknown } | null;
  const project = typeof b?.project === "string" ? b.project : "";
  if (!isSolanaAddress(project) && !/^llama:[a-z0-9-]{1,80}$/.test(project)) return Response.json({ error: "Pick a project first." }, { status: 400, headers: NO_STORE });
  const level = typeof b?.level === "string" && b.level in LEVEL_SCORE ? (b.level as Level) : null;
  const minUsd = typeof b?.minUsd === "number" && Number.isFinite(b.minUsd) ? Math.min(1e12, Math.max(0, Math.round(b.minUsd))) : 0;
  const projectName = typeof b?.projectName === "string" ? b.projectName.replace(/[^\p{L}\p{N} .\-_'()…]/gu, "").slice(0, 40) || project.slice(0, 8) : project.slice(0, 8);
  const rules = { minScore: level ? LEVEL_SCORE[level] : 0, minUsd, daily: b?.daily === true };
  // A project known only from the TVL list gets TVL drop alerts; an address needs a rule.
  const onChain = isSolanaAddress(project);
  if (onChain && !rules.minScore && !rules.minUsd && !rules.daily) return Response.json({ error: "Choose at least one kind of alert." }, { status: 400, headers: NO_STORE });
  // Following a project means Gumshoe watches it.
  if (onChain && !(await getWatched(project))) {
    const kind = await accountKind(project).catch(() => "account" as const);
    const r = await addWatched({ address: project, name: projectName, kind, addedBy: "visitor" });
    if (r.full) return Response.json({ error: "Gumshoe watches as many projects as it can right now." }, { status: 409, headers: NO_STORE });
  }
  const code = randomBytes(18).toString("base64url");
  await createLink({ project, projectName, rules }, code);
  return Response.json({ url: botLink(code) }, { headers: NO_STORE });
}
