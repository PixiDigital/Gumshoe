import { fromScheduler } from "@/lib/watch/cron";
import { runMonitor } from "@/lib/watch/monitor";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** GET /api/watch/run: one monitor run. Called by the "watch-projects" schedule only. */
export async function GET(req: Request) {
  if (!fromScheduler(req)) return new Response("Unauthorized", { status: 401 });
  const summary = await runMonitor();
  return Response.json(summary, { headers: { "Cache-Control": "no-store" } });
}
