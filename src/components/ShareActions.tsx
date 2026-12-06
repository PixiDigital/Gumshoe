"use client";

import { useState } from "react";

/**
 * Share buttons for a report. The copied link is the report page itself: X shows its card to
 * everyone, and wallets with Blinks turned on show the Blink (actions.json maps /t/* to it).
 */
export function ShareActions({ shareText, pageUrl }: { shareText: string; pageUrl: string }) {
  const [copied, setCopied] = useState(false);
  const intent = `https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(pageUrl)}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(pageUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", pageUrl);
    }
  }

  return (
    <div className="actions">
      <a className="btn btn-primary" href={intent} target="_blank" rel="noopener noreferrer">
        Share on X
      </a>
      <button type="button" className="btn" onClick={copy} aria-live="polite">
        {copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
}
