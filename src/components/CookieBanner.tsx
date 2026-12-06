"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { readConsent, saveConsent, subscribeConsent, type ConsentChoice } from "@/lib/consent";

/** "unset" until a choice is saved; "ssr" on the server so nothing flashes before hydration. */
function useConsent(): ConsentChoice | "unset" | "ssr" {
  return useSyncExternalStore(
    subscribeConsent,
    () => readConsent() ?? "unset",
    () => "ssr",
  );
}

export function CookieBanner() {
  const consent = useConsent();
  if (consent !== "unset") return null;
  return (
    <div className="cookie-banner" role="dialog" aria-live="polite" aria-label="Cookie notice">
      <p>
        This website uses cookies to offer you a better browsing experience. Find out more on{" "}
        <Link href="/cookie-notice">how we use cookies</Link>.
      </p>
      <div className="cookie-banner-actions">
        <button type="button" className="btn" onClick={() => saveConsent("necessary")}>
          Opt-out
        </button>
        <button type="button" className="btn" onClick={() => saveConsent("all")}>
          Accept
        </button>
      </div>
      <Link href="/cookie-notice" className="cookie-banner-details">
        Details
      </Link>
    </div>
  );
}

/** Buttons on the Cookie Notice page to change or reset the saved choice. */
export function ConsentControls() {
  const consent = useConsent();
  const label = consent === "all" ? "All cookies accepted" : consent === "necessary" ? "Necessary only" : consent === "unset" ? "No choice saved yet" : "";
  return (
    <div className="consent-controls">
      <p>
        Your current choice: <b>{label}</b>
      </p>
      <div className="actions">
        <button type="button" className="btn btn-primary btn-sm" onClick={() => saveConsent("all")}>
          Accept all
        </button>
        <button type="button" className="btn btn-sm" onClick={() => saveConsent("necessary")}>
          Necessary only
        </button>
        <button type="button" className="btn btn-sm" onClick={() => saveConsent(null)}>
          Reset consent
        </button>
      </div>
    </div>
  );
}
