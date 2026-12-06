"use client";

import Link from "next/link";
import { useWalletSession } from "./WalletProvider";

export function MyWalletButton() {
  const { session, openConnect } = useWalletSession();
  if (!session?.wallet) {
    return (
      <button className="btn" onClick={openConnect} style={{ alignSelf: "flex-start" }}>
        Connect wallet
      </button>
    );
  }
  if (!session.paid) {
    return (
      <Link className="btn" href="/pricing" style={{ alignSelf: "flex-start" }}>
        Wallet scan is on the paid plan · See plans
      </Link>
    );
  }
  return (
    <Link className="btn" href={`/wallet/${session.wallet}`} style={{ alignSelf: "flex-start" }}>
      Scan my wallet
    </Link>
  );
}
