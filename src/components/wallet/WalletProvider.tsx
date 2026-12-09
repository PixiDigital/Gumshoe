"use client";

import { useSignMessage } from "@solana/react";
import { getWalletFeature, useConnect, useWallets, type UiWallet, type UiWalletAccount } from "@wallet-standard/react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { createPortal } from "react-dom";
import { KNOWN_WALLETS } from "./walletIcons";

export type Session = { wallet: string | null; paid: boolean; freeLeft: number; freePerDay: number; credits: number };

type Ctx = {
  session: Session | null;
  refresh: () => Promise<void>;
  /** Connected wallet account in this tab (needed to sign payments). */
  account: UiWalletAccount | null;
  openConnect: () => void;
  signOut: () => Promise<void>;
};

const WalletCtx = createContext<Ctx | null>(null);

export function useWalletSession(): Ctx {
  const ctx = useContext(WalletCtx);
  if (!ctx) throw new Error("useWalletSession must be used inside WalletProvider");
  return ctx;
}

function toBase64(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}

/**
 * Name of the wallet app the visitor last connected (e.g. "Phantom"), kept in this browser only.
 * Silent reconnect asks only that wallet, so an account is never taken from another wallet app
 * that happens to hold the same address.
 */
const WALLET_NAME_KEY = "gumshoe:wallet-name";

/** Name the Mobile Wallet Adapter registers under on Android (see RegisterMwa). */
const MWA_NAME = "Mobile Wallet Adapter";

/** Phones and tablets: wallets there are apps, not browser extensions. */
function isPhone(): boolean {
  return typeof navigator !== "undefined" && /android|iphone|ipad|ipod/i.test(navigator.userAgent);
}

function rememberedWalletName(): string | null {
  try {
    return window.localStorage.getItem(WALLET_NAME_KEY);
  } catch {
    return null;
  }
}

function rememberWalletName(name: string | null) {
  try {
    if (name) window.localStorage.setItem(WALLET_NAME_KEY, name);
    else window.localStorage.removeItem(WALLET_NAME_KEY);
  } catch {
    /* storage blocked: Reconnect stays available */
  }
}

/** Solana wallets that can sign a message. */
function useSolanaWallets(): UiWallet[] {
  const wallets = useWallets();
  return useMemo(
    () => wallets.filter((w) => w.chains.some((c) => c.startsWith("solana:")) && w.features.includes("solana:signMessage")),
    [wallets],
  );
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [account, setAccount] = useState<UiWalletAccount | null>(null);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const wallets = useSolanaWallets();
  const signedIn = session?.wallet ?? null;

  // After a page load the wallet connection is gone, but the sign-in cookie is not. Ask each wallet,
  // silently (no popup), for accounts this site was already allowed to use, so paying works without
  // a "Reconnect" step.
  // Only once per page load, and never while a wallet already shares accounts: repeated connect
  // calls can reset some wallets' connection state.
  const triedSilent = useRef(false);
  useEffect(() => {
    if (!signedIn || triedSilent.current) return;
    const name = rememberedWalletName();
    for (const w of wallets) {
      if (w.name !== name || w.accounts.length > 0 || !w.features.includes("standard:connect")) continue;
      triedSilent.current = true;
      try {
        const feature = getWalletFeature(w, "standard:connect") as { connect: (input?: { silent?: boolean }) => Promise<unknown> };
        feature.connect({ silent: true }).catch(() => {});
      } catch {
        /* wallet does not support it: the Reconnect button stays */
      }
    }
  }, [signedIn, wallets]);

  // Use the signed-in wallet's account as soon as a wallet exposes it.
  const activeAccount = useMemo<UiWalletAccount | null>(() => {
    if (account || !signedIn) return account;
    const name = rememberedWalletName();
    for (const w of wallets) {
      if (w.name !== name) continue;
      const match = w.accounts.find((a) => a.address === signedIn);
      if (match) return match;
    }
    return null;
  }, [account, signedIn, wallets]);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) setSession((await res.json()) as Session);
    } catch {
      /* offline: keep the last known session */
    }
  }, []);

  useEffect(() => {
    let alive = true;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((s: Session | null) => {
        if (alive && s) setSession(s);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
    // Re-read on every page change so free checks and credits stay current after a check.
  }, [pathname]);

  const signOut = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    rememberWalletName(null);
    setAccount(null);
    await refresh();
    window.location.reload();
  }, [refresh]);

  const value = useMemo<Ctx>(
    () => ({ session, refresh, account: activeAccount, openConnect: () => setOpen(true), signOut }),
    [session, refresh, activeAccount, signOut],
  );

  return (
    <WalletCtx.Provider value={value}>
      {children}
      {open ? (
        <ConnectDialog
          onClose={() => setOpen(false)}
          onSignedIn={async (acc) => {
            setAccount(acc);
            setOpen(false);
            await refresh();
            window.location.reload();
          }}
          onConnected={setAccount}
          signedInWallet={session?.wallet ?? null}
        />
      ) : null}
    </WalletCtx.Provider>
  );
}

function ConnectDialog({
  onClose,
  onSignedIn,
  onConnected,
  signedInWallet,
}: {
  onClose: () => void;
  onSignedIn: (acc: UiWalletAccount) => void;
  onConnected: (acc: UiWalletAccount) => void;
  signedInWallet: string | null;
}) {
  const wallets = useSolanaWallets();
  const [account, setAccount] = useState<UiWalletAccount | null>(null);
  const phone = isPhone();
  const mwa = wallets.find((w) => w.name === MWA_NAME) ?? null;
  // A wallet built into this browser (an extension, or the wallet app's own browser).
  const injected = wallets.some((w) => w.name !== MWA_NAME);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return createPortal(
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal panel" role="dialog" aria-modal="true" aria-labelledby="connect-title" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2 id="connect-title" className="display">
            {account ? "Sign in" : "Connect a wallet"}
          </h2>
          <button className="btn btn-sm btn-ghost" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        {account ? (
          <SignStep
            account={account}
            onDone={() => onSignedIn(account)}
            skip={signedInWallet === account.address ? onClose : undefined}
          />
        ) : (
          <div className="stack" style={{ gap: 10 }}>
            <p className="muted">
              {phone && !injected
                ? "On a phone, your wallet is an app. Tap your wallet below: Gumshoe opens inside the wallet app, and you sign in there. No transaction, no fee."
                : wallets.length
                  ? "Pick your wallet. Next you sign a short message to prove it is yours. No transaction, no fee."
                  : "No Solana wallet found in this browser. Install one, then reload this page."}
            </p>
            <div className="wallet-list">
              {mwa ? (
                <WalletOption
                  key={mwa.name}
                  wallet={mwa}
                  icon={mwa.icon}
                  label="Wallet app on this phone"
                  onConnected={(acc) => {
                    onConnected(acc);
                    if (acc.address === signedInWallet) onClose();
                    else setAccount(acc);
                  }}
                />
              ) : null}
              {KNOWN_WALLETS.map((k) => {
                const installed = wallets.find((w) => w.name.toLowerCase().includes(k.name.toLowerCase()));
                // On a phone, open this page inside the wallet app's own browser, where the wallet is built in.
                if (!installed && phone && k.browse) {
                  return (
                    <a key={k.name} className="wallet-option" href={k.browse(window.location.href, window.location.origin)}>
                      <span className="wallet-name">
                        <WalletIcon src={k.icon} name={k.name} />
                        {k.name}
                      </span>
                      <span className="muted">Open in app ↗</span>
                    </a>
                  );
                }
                return installed ? (
                  <WalletOption
                    key={k.name}
                    wallet={installed}
                    icon={installed.icon || k.icon}
                    onConnected={(acc) => {
                      onConnected(acc);
                      // Already signed in with this wallet: the connection is all we needed (e.g. to pay).
                      if (acc.address === signedInWallet) onClose();
                      else setAccount(acc);
                    }}
                  />
                ) : (
                  <a key={k.name} className="wallet-option" href={k.url} target="_blank" rel="noopener noreferrer">
                    <span className="wallet-name">
                      <WalletIcon src={k.icon} name={k.name} />
                      {k.name}
                    </span>
                    <span className="muted">Install ↗</span>
                  </a>
                );
              })}
              {wallets
                .filter((w) => w !== mwa && !KNOWN_WALLETS.some((k) => w.name.toLowerCase().includes(k.name.toLowerCase())))
                .map((w) => (
                  <WalletOption
                    key={w.name}
                    wallet={w}
                    icon={w.icon}
                    onConnected={(acc) => {
                      onConnected(acc);
                      // Already signed in with this wallet: the connection is all we needed (e.g. to pay).
                      if (acc.address === signedInWallet) onClose();
                      else setAccount(acc);
                    }}
                  />
                ))}
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

function WalletOption({
  wallet,
  icon,
  label,
  onConnected,
}: {
  wallet: UiWallet;
  icon: string;
  label?: string;
  onConnected: (acc: UiWalletAccount) => void;
}) {
  const [isConnecting, connect] = useConnect(wallet);
  const [error, setError] = useState("");
  return (
    <button
      className="wallet-option"
      disabled={isConnecting}
      onClick={async () => {
        setError("");
        try {
          const accounts = await connect();
          const acc = accounts.find((a) => a.chains.some((c) => c.startsWith("solana:"))) ?? accounts[0];
          if (acc) {
            rememberWalletName(wallet.name);
            onConnected(acc);
          } else setError("No account was shared.");
        } catch {
          setError("Connection was cancelled.");
        }
      }}
    >
      <span className="wallet-name">
        {/* Wallet icons come from the wallet extension itself as data URIs. */}
        <WalletIcon src={icon} name={wallet.name} />
        {label ?? wallet.name}
      </span>
      <span className="muted">{isConnecting ? "Connecting…" : error || "Connect"}</span>
    </button>
  );
}

function SignStep({ account, onDone, skip }: { account: UiWalletAccount; onDone: () => void; skip?: () => void }) {
  const signMessage = useSignMessage(account);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function signIn() {
    setBusy(true);
    setError("");
    try {
      const nonceRes = await fetch("/api/auth/nonce", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wallet: account.address }),
      });
      const challenge = (await nonceRes.json()) as { nonce?: string; message?: string; error?: string };
      if (!nonceRes.ok || !challenge.nonce || !challenge.message) throw new Error(challenge.error || "Could not start sign-in.");
      const { signature } = await signMessage({ message: new TextEncoder().encode(challenge.message) });
      const verifyRes = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wallet: account.address, nonce: challenge.nonce, signature: toBase64(signature) }),
      });
      const result = (await verifyRes.json()) as { error?: string };
      if (!verifyRes.ok) throw new Error(result.error || "Sign-in failed.");
      onDone();
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "Signing was cancelled.");
      setBusy(false);
    }
  }

  return (
    <div className="stack" style={{ gap: 12 }}>
      <p className="muted">
        Connected <strong className="mono">{account.address.slice(0, 4)}…{account.address.slice(-4)}</strong>. Sign a short message to prove this wallet is yours.
        It does not send a transaction and costs nothing.
      </p>
      {skip ? (
        <button className="btn btn-primary" onClick={skip}>
          Continue
        </button>
      ) : (
        <button className="btn btn-primary" onClick={signIn} disabled={busy}>
          {busy ? "Waiting for your wallet…" : "Sign in to Gumshoe"}
        </button>
      )}
      {error ? (
        <p className="notice warn" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Wallet logo with a letter fallback if the image cannot load. */
function WalletIcon({ src, name }: { src: string; name: string }) {
  const [failed, setFailed] = useState(false);
  if (failed || !src) {
    return (
      <span className="token-fallback" aria-hidden>
        {name.slice(0, 1)}
      </span>
    );
  }
  return <img src={src} alt="" width={24} height={24} onError={() => setFailed(true)} />;
}
