"use client";

import { useEffect } from "react";

let registered = false;

/**
 * Adds "Mobile Wallet Adapter" to the wallet list on Android (Chrome and the Seeker app), so
 * wallet apps on the phone (Seed Vault, Phantom, Solflare) can sign in and pay.
 * The library is loaded on Android only; desktop browsers never download it.
 */
export function RegisterMwa() {
  useEffect(() => {
    if (registered || !/android/i.test(navigator.userAgent)) return;
    registered = true;
    import("@solana-mobile/wallet-standard-mobile")
      .then(({ registerMwa, createDefaultAuthorizationCache, createDefaultChainSelector, createDefaultWalletNotFoundHandler }) => {
        registerMwa({
          appIdentity: { name: "Gumshoe", uri: window.location.origin, icon: "logo.svg" },
          authorizationCache: createDefaultAuthorizationCache(),
          // Payments run on devnet until the mainnet launch.
          chains: ["solana:devnet"],
          chainSelector: createDefaultChainSelector(),
          onWalletNotFound: createDefaultWalletNotFoundHandler(),
        });
      })
      .catch(() => {
        registered = false;
      });
  }, []);
  return null;
}
