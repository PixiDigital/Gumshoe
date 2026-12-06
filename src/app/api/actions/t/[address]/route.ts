import { actionError, actionsJson, coverAction, optionsResponse, postResult, resultAction } from "@/lib/actions";
import { allowShared, clientKey } from "@/lib/rate-limit";
import { buildReport } from "@/lib/report";
import { isSolanaAddress } from "@/lib/solana/address";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ address: string }> };

/** Blink for one token: shows the check result right away (used when a report link is shared). */
export async function GET(req: Request, { params }: Ctx) {
  const { address } = await params;
  if (!isSolanaAddress(address)) return actionsJson(coverAction());
  if (!(await allowShared(`action:${clientKey(req)}`, 30))) return actionError("Too many checks. Try again in a minute.", 429);
  try {
    const report = await buildReport(address);
    return actionsJson(resultAction(report));
  } catch {
    return actionsJson({ ...coverAction(), error: { message: "Could not load this token right now." } });
  }
}

export const OPTIONS = optionsResponse;

/** Re-run the check for this token. */
export async function POST(req: Request, { params }: Ctx) {
  const { address } = await params;
  if (!isSolanaAddress(address)) return actionError("Invalid token address.");
  if (!(await allowShared(`action:${clientKey(req)}`, 20))) return actionError("Too many checks. Try again in a minute.", 429);
  try {
    return actionsJson(postResult(await buildReport(address)));
  } catch {
    return actionError("Data is not available right now. Try again in a minute.", 502);
  }
}
