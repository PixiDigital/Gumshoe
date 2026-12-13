import "server-only";
import { timingSafeEqual } from "node:crypto";
import { siteUrl } from "@/lib/site";
import type { WatchEvent } from "./store";

/**
 * Telegram bot, used only to send alerts to people who asked for them.
 * Set up by the site owner: TELEGRAM_BOT_TOKEN (from BotFather), TELEGRAM_BOT_USERNAME and
 * TELEGRAM_WEBHOOK_SECRET (a random string Telegram sends back with every update).
 */

const TOKEN = process.env.TELEGRAM_BOT_TOKEN ?? "";
const USERNAME = (process.env.TELEGRAM_BOT_USERNAME ?? "").replace(/^@/, "");
const SECRET = process.env.TELEGRAM_WEBHOOK_SECRET ?? "";

export const telegramReady = () => Boolean(TOKEN && USERNAME && SECRET);
export const botLink = (code: string) => `https://t.me/${USERNAME}?start=${code}`;

/** Checks the secret header Telegram sends with each webhook update. */
export function webhookAllowed(req: Request): boolean {
  const got = req.headers.get("x-telegram-bot-api-secret-token") ?? "";
  if (!SECRET || got.length !== SECRET.length) return false;
  return timingSafeEqual(Buffer.from(got), Buffer.from(SECRET));
}

export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function sendTelegram(chatId: string, html: string): Promise<boolean> {
  if (!TOKEN) return false;
  try {
    const res = await fetch(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: html, parse_mode: "HTML", link_preview_options: { is_disabled: true } }),
      signal: AbortSignal.timeout(8_000),
    });
    if (!res.ok) console.error("[telegram] send failed", res.status);
    return res.ok;
  } catch (err) {
    console.error("[telegram] send failed", err instanceof Error ? err.message : err);
    return false;
  }
}

const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const short = (a: string) => `${a.slice(0, 4)}…${a.slice(-4)}`;

export function eventLinks(e: WatchEvent): { trace: string | null; scan: string | null; tx: string | null } {
  const base = siteUrl();
  const isAddress = !e.project.startsWith("llama:");
  return {
    trace: e.signer ? `${base}/trace?q=${e.signer}&mode=wallet` : null,
    scan: isAddress ? `${base}/trace?q=${e.project}&mode=scan` : `${base}/watch`,
    tx: e.signature ? `${base}/trace?q=${e.signature}` : null,
  };
}

export function alertText(e: WatchEvent): string {
  const l = eventLinks(e);
  const head = e.kind === "tvl_drop" ? "📉 TVL drop" : e.kind === "big_move" ? "💸 Big move" : `🔎 ${e.level}`;
  const lines = [`<b>${head} · ${esc(e.projectName)}</b>`];
  if (e.reasons.length) lines.push(esc(e.reasons.join(" · ")));
  if (e.kind === "big_move") lines.push(`Moved ${usd(e.movedUsd)} in one transaction.`);
  if (e.signer) lines.push(`Wallet: <code>${esc(e.signer)}</code>`);
  const links = [l.trace && `<a href="${l.trace}">Follow its money</a>`, l.tx && `<a href="${l.tx}">The transaction</a>`, l.scan && `<a href="${l.scan}">Scan the project</a>`].filter(Boolean);
  lines.push(links.join(" · "));
  lines.push("<i>A signal to check, not proof.</i>");
  return lines.join("\n");
}

export function dailyText(project: string, events: WatchEvent[]): string {
  if (!events.length) return `<b>Daily report · ${esc(project)}</b>\nNothing suspicious in the last 24 hours.`;
  const top = events.slice(0, 5).map((e) => `• ${esc(e.level)}: ${esc(e.reasons.slice(0, 2).join(", ") || "big move")}${e.signer ? ` (${short(e.signer)})` : ""}`);
  return [`<b>Daily report · ${esc(project)}</b>`, `${events.length} finding${events.length === 1 ? "" : "s"} in the last 24 hours:`, ...top].join("\n");
}
