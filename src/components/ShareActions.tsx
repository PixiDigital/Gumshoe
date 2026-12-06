"use client";

import { useState } from "react";

export function ShareActions({ shareText, pageUrl, blinkUrl }: { shareText: string; pageUrl: string; blinkUrl: string }) {
  const [copied, setCopied] = useState(false);
  const intent = `https://x.com/intent/post?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(pageUrl)}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(blinkUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", blinkUrl);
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
