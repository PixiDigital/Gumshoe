"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { IconSearch, IconSend } from "./Icons";
import { LogoMark } from "./Logo";

const SUGGESTIONS = [
  "Is BONK risky right now?",
  "What are the most traded Solana tokens today?",
  "Explain SOL perps funding right now",
  "Which tokenized stocks are biggest?",
];

const TOOL_LABEL: Record<string, string> = {
  "tool-search_token": "Searching tokens",
  "tool-check_token": "Checking the token",
  "tool-perps_overview": "Reading perps markets",
  "tool-top_list": "Loading the list",
};

/** Renders the assistant's light markdown safely: links, **bold** and line breaks only. */
function Rich({ text }: { text: string }) {
  const out: React.ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1] && m[2]) {
      const href = m[2];
      const safe = href.startsWith("/") ? href : /^https:\/\//i.test(href) ? href : null;
      if (safe?.startsWith("/")) out.push(<Link key={k++} href={safe}>{m[1]}</Link>);
      else if (safe) out.push(<a key={k++} href={safe} target="_blank" rel="noopener noreferrer nofollow">{m[1]}</a>);
      else out.push(m[1]);
    } else if (m[3]) {
      out.push(<b key={k++}>{m[3]}</b>);
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

function Message({ m }: { m: UIMessage }) {
  if (m.role === "user") {
    const text = m.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
    return <div className="bubble user">{text}</div>;
  }
  return (
    <>
      {m.parts.map((p, i) => {
        if (p.type === "text" && p.text.trim()) {
          return (
            <div key={i} className="bubble bot">
              <Rich text={p.text} />
            </div>
          );
        }
        if (p.type.startsWith("tool-")) {
          const state = (p as { state?: string }).state;
          const done = state === "output-available";
          return (
            <div key={i} className="tool-note">
              <IconSearch size={13} /> {TOOL_LABEL[p.type] ?? "Looking up data"}
              {done ? " · done" : "…"}
            </div>
          );
        }
        return null;
      })}
    </>
  );
}

function friendlyError(error: Error): string {
  const raw = error.message ?? "";
  try {
    const j = JSON.parse(raw) as { error?: string };
    if (j.error) return j.error;
  } catch {
    // not JSON
  }
  if (raw && raw.length < 200 && !raw.includes("\n")) return raw;
  return "Something went wrong. Please try again in a minute.";
}

export function AskChat({ pending }: { pending?: { id: number; text: string } | null }) {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status, error } = useChat({ transport: new DefaultChatTransport({ api: "/api/ask" }) });
  const lastPending = useRef(0);
  const log = useRef<HTMLDivElement>(null);
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    if (pending && pending.id !== lastPending.current) {
      lastPending.current = pending.id;
      sendMessage({ text: pending.text.slice(0, 1000) });
    }
  }, [pending, sendMessage]);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  function submit(text: string) {
    const t = text.trim();
    if (!t || busy) return;
    sendMessage({ text: t });
    setInput("");
  }

  return (
    <div className="ask-shell">
      <div className="ask-log" ref={log} aria-live="polite">
        {messages.length === 0 ? (
          <div style={{ margin: "auto", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: 14, maxWidth: 520 }}>
            <LogoMark size={44} />
            <h2 className="display" style={{ margin: 0, fontSize: 22 }}>
              Ask Gumshoe
            </h2>
            <p className="muted" style={{ margin: 0 }}>
              Ask about any Solana token, tokenized stock or perp market. Every answer uses live market data and shows where each fact comes from.
            </p>
            <div className="suggest" style={{ justifyContent: "center" }}>
              {SUGGESTIONS.map((s) => (
                <button key={s} type="button" className="btn btn-sm" onClick={() => submit(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m) => <Message key={m.id} m={m} />)
        )}
        {status === "submitted" ? <div className="tool-note">Checking…</div> : null}
        {error ? (
          <div className="notice warn" role="alert">
            {friendlyError(error)}
          </div>
        ) : null}
      </div>
      <form
        className="ask-form"
        onSubmit={(e) => {
          e.preventDefault();
          submit(input);
        }}
      >
        <label htmlFor="ask-input" className="sr-only">
          Your question
        </label>
        <textarea
          id="ask-input"
          value={input}
          maxLength={1000}
          rows={1}
          placeholder="Ask about a token, e.g. Is JUP safe?"
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit(input);
            }
          }}
        />
        <button type="submit" className="btn btn-primary" disabled={busy || !input.trim()} aria-label="Send">
          <IconSend size={17} />
        </button>
      </form>
      <p className="muted tiny" style={{ margin: "8px 0 0" }}>
        Not financial advice. Answers can be wrong, so check the full report. Limited free questions per day.
      </p>
    </div>
  );
}
