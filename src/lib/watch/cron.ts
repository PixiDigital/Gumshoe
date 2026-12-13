import "server-only";
import { timingSafeEqual } from "node:crypto";

/** Vercel Schedules call the run routes with "Authorization: Bearer $CRON_SECRET". */
export function fromScheduler(req: Request): boolean {
  const secret = process.env.CRON_SECRET ?? "";
  const got = req.headers.get("authorization") ?? "";
  const want = `Bearer ${secret}`;
  if (secret.length < 16 || got.length !== want.length) return false;
  return timingSafeEqual(Buffer.from(got), Buffer.from(want));
}
