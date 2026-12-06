import "server-only";
import type { ActionError, ActionGetResponse, LinkedAction, NextAction, PostResponse } from "@solana/actions-spec";
import { ticker } from "./format";
import type { TokenReport } from "./report";
import { LEVEL_LABEL } from "./risk/score";
import { reportUrl, siteUrl } from "./site";

/** Solana mainnet, as a CAIP-2 chain id. */
export const SOLANA_MAINNET = "solana:5eykt4UsFv8P8NJdTREpY1vzqKqZKvdp";

export const ACTIONS_HEADERS: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, Content-Encoding, Accept-Encoding, X-Accept-Action-Version, X-Accept-Blockchain-Ids",
  "Access-Control-Expose-Headers": "X-Action-Version, X-Blockchain-Ids",
  "X-Action-Version": "2.4",
  "X-Blockchain-Ids": SOLANA_MAINNET,
  "Content-Type": "application/json",
};

export function actionsJson(body: unknown, status = 200, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), { status, headers: { ...ACTIONS_HEADERS, ...extra } });
}

export function actionError(message: string, status = 400) {
  const body: ActionError = { message };
  return actionsJson(body, status);
}

export const optionsResponse = () => new Response(null, { status: 204, headers: ACTIONS_HEADERS });

const QUERY_PARAM = {
  name: "q",
  label: "Token address or ticker",
  required: true,
  type: "text" as const,
};

/** Input + button that runs a read-only check. No transaction, nothing to sign. */
export function checkLink(label = "Check token"): LinkedAction {
  return { type: "post", label, href: "/api/actions/check?q={q}", parameters: [QUERY_PARAM] };
}

export function coverAction(): ActionGetResponse {
  return {
    type: "action",
    icon: `${siteUrl()}/api/card?format=square`,
    title: "Gumshoe: is this Solana token safe?",
    description: "Plain answer in 5 seconds: who holds it, can you sell it, what the creator can still do. Not financial advice.",
    label: "Check token",
    links: { actions: [checkLink()] },
  };
}

function reasonLines(r: TokenReport): string {
  const reasons = r.risk.reasons.filter((x) => x.tone !== "unknown").slice(0, 4);
  return reasons.map((x) => `• ${x.text}`).join("\n");
}

/** The Blink showing a finished check, with a link to the full report and a box to check another. */
export function resultAction(r: TokenReport): NextAction {
  return {
    type: "action",
    icon: `${siteUrl()}/api/card?format=square&address=${r.address}`,
    title: `${ticker(r.symbol)}: ${r.risk.score}/100 ${LEVEL_LABEL[r.risk.level]}`,
    description: `${r.risk.summary}\n\n${reasonLines(r)}\n\nChecked just now. Not financial advice.`,
    label: "Check another",
    links: {
      actions: [
        { type: "external-link", label: "Full report", href: `/api/actions/report/${r.address}` },
        checkLink("Check another"),
      ],
    },
  };
}

export function postResult(r: TokenReport): PostResponse {
  return {
    type: "post",
    message: `${ticker(r.symbol)}: ${r.risk.score}/100 ${LEVEL_LABEL[r.risk.level]}`,
    links: { next: { type: "inline", action: resultAction(r) } },
  };
}

export { reportUrl };
