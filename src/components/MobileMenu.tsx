"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { openAsk } from "./AskWidget";
import { LEARN_GROUPS } from "./LearnMenu";

const MAIN = [
  { href: "/how-to-use", label: "How to use" },
  { href: "/#explore", label: "Explore" },
  { href: "/top", label: "Top 100" },
  { href: "/terminal", label: "Terminal" },
  { href: "/analysis", label: "Analysis" },
  { href: "/wallet", label: "Wallet scan" },
  { href: "/trace", label: "Track & trace" },
  { href: "/watch", label: "Watch projects live" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/pricing", label: "Pricing" },
];

/** Hamburger menu for phones and small laptops. */
export function MobileMenu() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <button type="button" className="menu-toggle" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      {open
        ? createPortal(
            <div className="sheet-backdrop" onClick={close}>
              <nav className="sheet" aria-label="Menu" onClick={(e) => e.stopPropagation()}>
                <div className="sheet-head">
                  <span className="label">Menu</span>
                  <button type="button" className="menu-toggle" aria-label="Close menu" onClick={close}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                      <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                  </button>
                </div>
                <div className="sheet-main">
                  {MAIN.map((l) => (
                    <Link key={l.href} href={l.href} onClick={close}>
                      {l.label}
                    </Link>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      close();
                      openAsk();
                    }}
                  >
                    Ask Gumshoe
                  </button>
                </div>
                {LEARN_GROUPS.map((g) => (
                  <div key={g.label} className="sheet-group">
                    <span className="label">{g.label}</span>
                    {g.items.map((i) => (
                      <Link key={i.href} href={i.href} onClick={close}>
                        {i.title}
                      </Link>
                    ))}
                  </div>
                ))}
              </nav>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
