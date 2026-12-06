import { currentWallet } from "@/lib/auth/session";
import { isPaid } from "@/lib/meter";
import { convertToModelMessages, createUIMessageStreamResponse, isStepCount, streamText, toUIMessageStream, type UIMessage } from "ai";
import { ASK_INSTRUCTIONS, askTools } from "@/lib/ask/tools";
import { allowShared } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** The model id comes only from the GUMSHOE_AI_MODEL environment variable (Vercel AI Gateway id). */
const MODEL = process.env.GUMSHOE_AI_MODEL?.trim() ?? "";

const MAX_MESSAGES = 12;
const MAX_TEXT = 1200;
const PER_MINUTE = 6;
const PER_DAY = 25;

function textLength(m: UIMessage) {
  return m.parts.reduce((s, p) => s + (p.type === "text" ? p.text.length : 0), 0);
}

export async function POST(req: Request) {
  if (!MODEL) return Response.json({ error: "Ask Gumshoe is not available right now." }, { status: 503 });
  // Ask Gumshoe is a paid-plan feature: a signed-in wallet that bought a check pack.
  const wallet = await currentWallet();
  if (!wallet) return Response.json({ error: "Connect your wallet to use Ask Gumshoe." }, { status: 401 });
  if (!(await isPaid(wallet))) return Response.json({ error: "Ask Gumshoe is part of the paid plan." }, { status: 402 });
  // Limits are per wallet and shared by all server instances, so the chat budget holds.
  if (!(await allowShared(`ask-min:${wallet}`, PER_MINUTE))) {
    return Response.json({ error: "Too many questions. Wait a minute and try again." }, { status: 429 });
  }
  if (!(await allowShared(`ask-day:${wallet}`, PER_DAY, 86_400_000))) {
    return Response.json({ error: `You reached today's limit of ${PER_DAY} questions.` }, { status: 429 });
  }

  let messages: UIMessage[];
  try {
    const body = (await req.json()) as { messages?: UIMessage[] };
    messages = Array.isArray(body.messages) ? body.messages.slice(-MAX_MESSAGES) : [];
  } catch {
    return Response.json({ error: "Bad request" }, { status: 400 });
  }
  const last = messages[messages.length - 1];
  if (!last || last.role !== "user" || textLength(last) === 0) return Response.json({ error: "Ask a question first." }, { status: 400 });
  if (messages.some((m) => m.role === "user" && textLength(m) > MAX_TEXT)) {
    return Response.json({ error: `Please keep questions under ${MAX_TEXT} characters.` }, { status: 400 });
  }

  const result = streamText({
    model: MODEL,
    instructions: ASK_INSTRUCTIONS,
    messages: await convertToModelMessages(messages),
    tools: askTools,
    stopWhen: isStepCount(6),
    maxOutputTokens: 900,
    onError: ({ error }) => {
      // Logged on the server only. Provider errors never contain our API key.
      console.error("[ask] model error:", error instanceof Error ? `${error.name}: ${error.message}` : error);
    },
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      onError: (error) => {
        const msg = error instanceof Error ? error.message : String(error);
        // Details stay in the server log; visitors get a plain message.
        if (/credit|payment|billing|quota|insufficient|free (tier|credits)|restricted/i.test(msg)) return "Ask Gumshoe is busy right now. Please try again later.";
        return "The answer service had a problem. Please try again.";
      },
    }),
  });
}
