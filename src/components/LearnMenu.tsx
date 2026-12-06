"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export const LEARN_GROUPS = [
  {
    label: "Start here",
    items: [
      { href: "/learn", title: "Learn crypto", text: "The basics, in plain words" },
      { href: "/learn/blockchain", title: "Learn blockchain", text: "How blockchains work, step by step" },
      { href: "/learn/wallets", title: "Wallets", text: "Pick a wallet and keep it safe" },
    ],
  },
  {
    label: "Solana",
    items: [
      { href: "/learn/solana", title: "Learn about Solana", text: "10-part series with live SOL data" },
      { href: "/learn/solana/what-is-solana", title: "What is Solana?", text: "The network and how it is used" },
      { href: "/news", title: "News", text: "Live crypto news" },
    ],
  },
];

/** "Learn" dropdown in the header. */
export function LearnMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const path = usePathname();
  const active = path.startsWith("/learn") || path.startsWith("/news");

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="menu" ref={ref} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        className={`nav-btn${active ? " is-active" : ""}`}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
        onMouseEnter={() => setOpen(true)}
      >
        Learn
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true" style={{ marginLeft: 6 }}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open ? (
        <div className="menu-panel menu-wide">
          {LEARN_GROUPS.map((g) => (
            <div key={g.label} className="menu-group">
              <p className="label menu-label">{g.label}</p>
              {g.items.map((it) => (
                <Link key={it.href} href={it.href} className="menu-item" onClick={() => setOpen(false)}>
                  <span className="menu-title">{it.title}</span>
                  <span className="menu-text">{it.text}</span>
                </Link>
              ))}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
