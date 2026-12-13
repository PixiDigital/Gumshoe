import { subscribe, subscriptionsOfChat, takeLink, unsubscribe } from "@/lib/watch/store";
import { esc, sendTelegram, webhookAllowed } from "@/lib/watch/telegram";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";

type Update = { message?: { chat?: { id?: number; type?: string }; text?: string } };

const HELP = [
  "<b>Gumshoe alerts</b>",
  "Pick a project on the site and press <i>Get alerts on Telegram</i> to add it here.",
  "/list: what you follow",
  "/stop 2: stop the second one on the list",
  "/stop all: stop everything",
].join("\n");

const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

/** POST /api/telegram: updates from the Telegram bot (webhook, checked by its secret header). */
export async function POST(req: Request) {
  if (!webhookAllowed(req)) return new Response("Unauthorized", { status: 401 });
  const u = (await req.json().catch(() => null)) as Update | null;
  const chat = u?.message?.chat?.id;
  const text = (u?.message?.text ?? "").trim();
  // Only private chats: alerts go to the person who asked for them.
  if (!chat || u?.message?.chat?.type !== "private" || !text) return Response.json({ ok: true });
  const chatId = String(chat);
  const [cmd, arg = ""] = text.split(/\s+/, 2);

  if (cmd === "/start" && /^[A-Za-z0-9_-]{20,64}$/.test(arg)) {
    const link = await takeLink(arg);
    if (!link) {
      await sendTelegram(chatId, "That link has expired. Open the project on the site and press <i>Get alerts on Telegram</i> again.");
      return Response.json({ ok: true });
    }
    const r = await subscribe(chatId, link);
    if (!r.ok) {
      await sendTelegram(chatId, "You follow 20 projects already. Stop one with /stop first.");
      return Response.json({ ok: true });
    }
    const rules = [
      link.rules.minScore ? `wallets from score ${link.rules.minScore} up` : null,
      link.rules.minUsd ? `any transaction over ${usd(link.rules.minUsd)}` : null,
      "sharp TVL drops",
      link.rules.daily ? "a daily report at 08:00 UTC" : null,
    ].filter(Boolean);
    await sendTelegram(chatId, `✅ You now get alerts for <b>${esc(link.projectName)}</b>: ${rules.join(", ")}.\n/list shows what you follow.`);
    return Response.json({ ok: true });
  }

  if (cmd === "/list") {
    const subs = await subscriptionsOfChat(chatId);
    const lines = subs.map((s, i) => `${i + 1}. ${esc(s.projectName)}`);
    await sendTelegram(chatId, subs.length ? `<b>You follow</b>\n${lines.join("\n")}\n\n/stop 1 stops the first one.` : `You follow nothing yet. Pick a project at ${siteUrl()}/watch`);
    return Response.json({ ok: true });
  }

  if (cmd === "/stop") {
    const subs = await subscriptionsOfChat(chatId);
    const pick = arg === "all" ? subs : subs.filter((_, i) => String(i + 1) === arg);
    if (!pick.length) {
      await sendTelegram(chatId, "Send /list, then /stop with the number, or /stop all.");
      return Response.json({ ok: true });
    }
    for (const s of pick) await unsubscribe(chatId, s.project);
    await sendTelegram(chatId, `Stopped: ${pick.map((s) => esc(s.projectName)).join(", ")}.`);
    return Response.json({ ok: true });
  }

  await sendTelegram(chatId, HELP);
  return Response.json({ ok: true });
}
