import type { ExternalLinkResponse } from "@solana/actions-spec";
import { actionError, actionsJson, optionsResponse } from "@/lib/actions";
import { reportUrl } from "@/lib/site";
import { isSolanaAddress } from "@/lib/solana/address";

type Ctx = { params: Promise<{ address: string }> };

export const OPTIONS = optionsResponse;

/** "Full report" button in the Blink: opens the web report. */
export async function POST(_req: Request, { params }: Ctx) {
  const { address } = await params;
  if (!isSolanaAddress(address)) return actionError("Invalid token address.");
  const body: ExternalLinkResponse = { type: "external-link", externalLink: reportUrl(address) };
  return actionsJson(body);
}
