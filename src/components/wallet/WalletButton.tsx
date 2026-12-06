"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useWalletSession } from "./WalletProvider";

function short(a: string): string {
  return `${a.slice(0, 4)}…${a.slice(-4)}`;
}

export function WalletButton() {
  const { session, openConnect, signOut } = useWalletSession();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  if (!session?.wallet) {
    return (
      <button className="btn btn-sm wallet-btn" onClick={openConnect}>
        Connect wallet
      </button>
    );
  }

  return (
    <div className="menu" ref={ref}>
      <button className="btn btn-sm wallet-btn" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span className="wallet-dot" aria-hidden />
        <span className="mono">{short(session.wallet)}</span>
        <span className="wallet-credits">{chipLabel(session.freeLeft, session.credits)}</span>
      </button>
      {open ? (
        <div className="menu-panel menu-right" role="menu">
          <p className="menu-note">
            {session.paid ? "Paid plan" : "Free plan"} · {session.freeLeft} of {session.freePerDay} free checks left today
          </p>
          <Link role="menuitem" className="menu-item" href={session.paid ? `/wallet/${session.wallet}` : "/pricing"} onClick={() => setOpen(false)}>
            {session.paid ? "Scan my wallet" : "Wallet scan (paid plan)"}
          </Link>
          <Link role="menuitem" className="menu-item" href="/portfolio" onClick={() => setOpen(false)}>
            Portfolio
          </Link>
          <Link role="menuitem" className="menu-item" href="/pricing" onClick={() => setOpen(false)}>
            {session.paid ? "Buy more credits" : "Upgrade"}
          </Link>
          <button role="menuitem" className="menu-item" onClick={signOut}>
            Sign out
          </button>
        </div>
      ) : null}
    </div>
  );
}

function chipLabel(freeLeft: number, credits: number): string {
  if (freeLeft > 0 && credits > 0) return `${freeLeft} free · ${credits} cr`;
  if (freeLeft > 0) return `${freeLeft} free left`;
  return `${credits} credits`;
}
