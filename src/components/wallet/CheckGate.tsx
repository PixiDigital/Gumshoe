"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useWalletSession } from "./WalletProvider";

/**
 * The "Run Gumshoe risk check" button. Browsing is free; running the check spends one free check
 * (3 a day without a wallet, 5 a day with one), then one credit. A token already checked today reopens for free.
 *
 * variant "panel": on the token page, in place of the risk verdict; reloads the page when done.
 * variant "button": a single button (pair page); opens the token's check when done.
 */
export function CheckGate({ address, variant = "panel", checked = false }: { address: string; variant?: "panel" | "button"; checked?: boolean }) {
  const { session, refresh, openConnect } = useWalletSession();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signedIn = Boolean(session?.wallet);
  const freeLeft = session?.freeLeft ?? 0;
  const credits = session?.credits ?? 0;
  const outOfChecks = signedIn && !checked && freeLeft <= 0 && credits <= 0;
  // No wallet and the free guest checks for today are used: the next step is connecting one.
  const needsWallet = Boolean(session) && !signedIn && freeLeft <= 0;

  async function run() {
    if (needsWallet) {
      openConnect();
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/check/run", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ address }) });
      if (res.status === 401) {
        openConnect();
        return;
      }
      await refresh();
      if (res.status === 402) return;
      if (!res.ok) {
        setError("Could not run the check right now. Try again in a minute.");
        return;
      }
      if (variant === "button") router.push(`/t/${address}`);
      else router.refresh();
    } catch {
      setError("Could not reach Gumshoe. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  let note = " ";
  if (checked) note = "Already checked today. Opening it again is free.";
  else if (needsWallet) note = "Your 3 free checks without a wallet are used for today. Connect a wallet to get 5 free checks every day.";
  else if (session && !signedIn) note = `No wallet needed. Uses 1 of your 3 free checks. ${freeLeft} left today.`;
  else if (outOfChecks) note = "Your 5 free checks for today are used and you have no credits left. Free checks come back tomorrow.";
  else if (signedIn && freeLeft > 0) note = `Uses 1 of your free checks. ${freeLeft} left today.`;
  else if (signedIn) note = `Uses 1 credit. ${credits} credit${credits === 1 ? "" : "s"} left.`;

  const action = checked ? (
    <Link className="btn btn-primary" href={`/t/${address}`} prefetch={false}>
      Open Gumshoe risk check
    </Link>
  ) : outOfChecks ? (
    <Link className="btn btn-primary" href="/pricing">
      Buy a check pack
    </Link>
  ) : (
    <button className="btn btn-primary" onClick={run} disabled={busy || !session}>
      {busy ? "Checking…" : needsWallet ? "Connect wallet to check" : "Run Gumshoe risk check"}
    </button>
  );

  if (variant === "button") {
    return (
      <div className="stack" style={{ gap: 8 }}>
        {action}
        <p className="muted tiny" style={{ margin: 0 }} aria-live="polite">
          {error ?? note}
        </p>
      </div>
    );
  }

  return (
    <div className="run-check">
      <p className="label" style={{ margin: 0 }}>
        Gumshoe risk check
      </p>
      <p className="muted" style={{ margin: 0 }}>
        Score, the reasons behind it, who holds the supply, whether you can sell, creator powers and the last 24 hours, in plain English.
      </p>
      <div className="actions">{action}</div>
      <p className="muted tiny" style={{ margin: 0 }} aria-live="polite">
        {error ?? note}
      </p>
    </div>
  );
}
