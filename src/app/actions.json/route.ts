import type { ActionsJson } from "@solana/actions-spec";
import { ACTIONS_HEADERS } from "@/lib/actions";

/** Tells Blink clients which pages on this site are Solana Actions. */
export function GET() {
  const body: ActionsJson = {
    rules: [
      { pathPattern: "/t/*", apiPath: "/api/actions/t/*" },
      { pathPattern: "/", apiPath: "/api/actions/check" },
      { pathPattern: "/api/actions/**", apiPath: "/api/actions/**" },
    ],
  };
  return new Response(JSON.stringify(body), { headers: ACTIONS_HEADERS });
}

export const OPTIONS = () => new Response(null, { status: 204, headers: ACTIONS_HEADERS });
