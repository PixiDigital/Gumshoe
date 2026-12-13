import { fromScheduler } from "@/lib/watch/cron";
import { runDaily } from "@/lib/watch/monitor";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** GET /api/watch/daily: the daily Telegram reports. Called by the "watch-daily" schedule only. */
export async function GET(req: Request) {
  if (!fromScheduler(req)) return new Response("Unauthorized", { status: 401 });
  return Response.json(await runDaily(), { headers: { "Cache-Control": "no-store" } });
}
