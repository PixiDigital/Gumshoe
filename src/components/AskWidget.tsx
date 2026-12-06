"use client";

import Link from "next/link";
import { useWalletSession } from "./wallet/WalletProvider";

import { useEffect, useState } from "react";
import { AskChat } from "./AskChat";
import { LogoMark } from "./Logo";

export const ASK_EVENT = "gumshoe:ask";

/** Open the chat from anywhere, optionally with a question to send. */
export function openAsk(question?: string) {
  window.dispatchEvent(new CustomEvent(ASK_EVENT, { detail: { q: question } }));
}

/** Floating chat: a logo button in the corner that opens a small chat window. */
export function AskWidget() {
  const { session, openConnect } = useWalletSession();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<{ id: number; text: string } | null>(null);

  useEffect(() => {
    const onAsk = (e: Event) => {
      const q = (e as CustomEvent<{ q?: string }>).detail?.q;
      setOpen(true);
      if (q) setPending({ id: Date.now(), text: q });
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener(ASK_EVENT, onAsk);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(ASK_EVENT, onAsk);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <>
      <div className={`ask-window${open ? " open" : ""}`} role="dialog" aria-label="Ask Gumshoe" aria-hidden={!open} inert={!open}>
        <div className="ask-window-head">
          <span style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
            <LogoMark size={22} /> Ask Gumshoe
          </span>
          <button type="button" className="ask-close" onClick={() => setOpen(false)} aria-label="Close chat">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        {session === null ? (
          <p className="muted" style={{ padding: 16 }}>
            Loading…
          </p>
        ) : session.paid ? (
          <AskChat pending={pending} />
        ) : (
          <div className="ask-locked">
            <p className="label">Paid plan</p>
            <p>
              Ask Gumshoe answers questions about any Solana token with live market data and the Gumshoe risk score. It is part of the paid plan.
            </p>
            {session.wallet ? (
              <Link className="btn btn-primary" href="/pricing" onClick={() => setOpen(false)}>
                Unlock with a check pack
              </Link>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setOpen(false);
                  openConnect();
                }}
              >
                Connect wallet
              </button>
            )}
          </div>
        )}
      </div>
      <button type="button" className={`ask-fab${open ? " hidden" : ""}`} onClick={() => setOpen(true)} aria-label="Open Ask Gumshoe chat">
        <LogoMark size={34} />
      </button>
    </>
  );
}

/** A button or link that opens the chat with a question. */
export function AskButton({ question, className = "btn", children = "Ask Gumshoe" }: { question?: string; className?: string; children?: React.ReactNode }) {
  return (
    <button type="button" className={className} onClick={() => openAsk(question)}>
      {children}
    </button>
  );
}
