"use client";

import {
  AccountRole,
  address,
  appendTransactionMessageInstruction,
  createSolanaRpc,
  createTransactionMessage,
  getBase58Decoder,
  pipe,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  signAndSendTransactionMessageWithSigners,
} from "@solana/kit";
import { useWalletAccountTransactionSendingSigner } from "@solana/react";
import { getTransferSolInstruction } from "@solana-program/system";
import type { UiWalletAccount } from "@wallet-standard/react";
import { useState } from "react";
import type { Pack } from "@/lib/pricing";
import { useWalletSession } from "./WalletProvider";

const DEVNET_RPC = "https://api.devnet.solana.com";

type Intent = { reference: string; treasury: string; lamports: number; credits: number };

export function BuyPack({ pack }: { pack: Pack }) {
  const { session, account, openConnect } = useWalletSession();
  if (!session?.wallet) {
    return (
      <button className="btn btn-primary" onClick={openConnect}>
        Connect wallet to buy
      </button>
    );
  }
  if (!account || account.address !== session.wallet) {
    return (
      <button className="btn btn-primary" onClick={openConnect}>
        Reconnect wallet to pay
      </button>
    );
  }
  if (!account.chains.includes("solana:devnet")) {
    return <p className="muted tiny">Your wallet does not offer Solana devnet. Turn on testnet or developer mode in your wallet, then reconnect.</p>;
  }
  return <PayButton account={account} pack={pack} />;
}

function PayButton({ account, pack }: { account: UiWalletAccount; pack: Pack }) {
  const signer = useWalletAccountTransactionSendingSigner(account, "solana:devnet");
  const { refresh } = useWalletSession();
  const [step, setStep] = useState<"idle" | "intent" | "sign" | "confirm" | "done">("idle");
  const [msg, setMsg] = useState("");
  // A sent payment that could not be confirmed yet; "Check payment again" retries it without paying twice.
  const [pending, setPending] = useState<{ reference: string; signature: string } | null>(null);

  /** Asks the server to confirm a sent payment, for about 40 seconds. True when credited. */
  async function confirm(reference: string, signature: string): Promise<boolean> {
    setStep("confirm");
    for (let i = 0; i < 20; i++) {
      const cr = await fetch("/api/pay/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference, signature }),
      });
      const body = (await cr.json()) as { status?: string; credits?: number; added?: number; error?: string };
      if (cr.status === 202) {
        await new Promise((r) => setTimeout(r, 2000));
        continue;
      }
      if (!cr.ok || body.status !== "credited") throw new Error(body.error || "The payment could not be verified.");
      setPending(null);
      setStep("done");
      setMsg(`Added ${body.added} credits. You now have ${body.credits}.`);
      await refresh();
      return true;
    }
    return false;
  }

  async function checkAgain() {
    if (!pending) return;
    setMsg("");
    try {
      if (!(await confirm(pending.reference, pending.signature))) {
        setStep("idle");
        setMsg("Still not confirmed. Try again in a minute. Do not pay twice.");
      }
    } catch (e) {
      setPending(null);
      setStep("idle");
      setMsg(e instanceof Error && e.message ? e.message : "The payment could not be verified.");
    }
  }

  async function pay() {
    setMsg("");
    try {
      setStep("intent");
      const ir = await fetch("/api/pay/intent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pack: pack.id }) });
      const intent = (await ir.json()) as Intent & { error?: string };
      if (!ir.ok) throw new Error(intent.error || "Could not start the payment.");

      setStep("sign");
      const { value: latestBlockhash } = await createSolanaRpc(DEVNET_RPC).getLatestBlockhash().send();
      const transfer = getTransferSolInstruction({ source: signer, destination: address(intent.treasury), amount: BigInt(intent.lamports) });
      // Solana Pay style reference: a read-only extra account that ties this transfer to our request.
      const withReference = { ...transfer, accounts: [...transfer.accounts, { address: address(intent.reference), role: AccountRole.READONLY }] };
      const message = pipe(
        createTransactionMessage({ version: 0 }),
        (m) => setTransactionMessageFeePayerSigner(signer, m),
        (m) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, m),
        (m) => appendTransactionMessageInstruction(withReference, m),
      );
      const sigBytes = await signAndSendTransactionMessageWithSigners(message);
      const signature = getBase58Decoder().decode(sigBytes);

      setPending({ reference: intent.reference, signature });
      if (await confirm(intent.reference, signature)) return;
      setStep("idle");
      setMsg("Your payment was sent but is not confirmed yet. Press \u201cCheck payment again\u201d in a minute. Do not pay twice.");
    } catch (e) {
      // Full wallet error in the browser console, to tell wallet problems from network ones.
      console.error("[pay] payment failed:", e);
      setPending(null);
      setStep("idle");
      setMsg(e instanceof Error && e.message ? e.message : "Payment was cancelled.");
    }
  }

  const label = { idle: `Pay ${pack.sol} devnet SOL`, intent: "Preparing…", sign: "Approve in your wallet…", confirm: "Confirming on Solana…", done: "Paid" }[step];
  return (
    <div className="stack" style={{ gap: 8 }}>
      {pending && step === "idle" ? (
        <button className="btn btn-primary" onClick={checkAgain}>
          Check payment again
        </button>
      ) : (
        <button className="btn btn-primary" onClick={pay} disabled={step !== "idle"}>
          {label}
        </button>
      )}
      {msg ? (
        <p className={`tiny ${step === "done" ? "up" : "muted"}`} role="status" style={{ margin: 0 }}>
          {msg}
        </p>
      ) : null}
    </div>
  );
}
