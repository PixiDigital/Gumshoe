"use client";

import Link from "next/link";
import { useState } from "react";
import { useWalletSession } from "./WalletProvider";

export function WalletGate({
  address,
  signedIn,
  paid,
  own,
  credits,
  cost,
}: {
  address: string;
  signedIn: boolean;
  paid: boolean;
  own: boolean;
  credits: number;
  cost: number;
}) {
  const { openConnect } = useWalletSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function unlock() {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/wallet/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address }),
      });
      const body = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(body.error || "Could not unlock this scan.");
      window.location.reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not unlock this scan.");
      setBusy(false);
    }
  }

  return (
    <section className="panel gate" aria-labelledby="wgate-title" style={{ margin: 0, maxWidth: 680 }}>
      <p className="label">Paid plan</p>
      <h2 id="wgate-title" className="display">
        Wallet scan
      </h2>
      <p className="muted">
        See every token a wallet holds, what it is worth right now, a risk score for its biggest positions, and an NFT check that flags scam airdrops.
        Included with any check pack: your own wallet at no extra cost, other wallets for {cost} credits each.
      </p>
      {!signedIn ? (
        <div className="actions">
          <button className="btn btn-primary" onClick={openConnect}>
            Connect wallet
          </button>
          <Link className="btn" href="/pricing">
            See plans
          </Link>
        </div>
      ) : !paid ? (
        <div className="actions" style={{ alignItems: "center" }}>
          <Link className="btn btn-primary" href="/pricing">
            Upgrade with a check pack
          </Link>
          <span className="muted tiny">You are on the free plan.</span>
        </div>
      ) : own ? null : credits >= cost ? (
        <div className="actions" style={{ alignItems: "center" }}>
          <button className="btn btn-primary" onClick={unlock} disabled={busy}>
            {busy ? "Unlocking…" : `Scan for ${cost} credits`}
          </button>
          <span className="muted tiny">You have {credits} credits. Reopening this wallet today is free.</span>
        </div>
      ) : (
        <div className="actions" style={{ alignItems: "center" }}>
          <Link className="btn btn-primary" href="/pricing">
            Buy more credits
          </Link>
          <span className="muted tiny">
            Scanning another wallet costs {cost} credits. You have {credits}.
          </span>
        </div>
      )}
      {error ? (
        <p className="notice warn" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}
