/** Cookie consent choice, kept in this browser's local storage for 12 months. */
export type ConsentChoice = "all" | "necessary";

export const CONSENT_KEY = "gumshoe.cookie-consent.v1";
const EVENT = "gumshoe:consent";
const MAX_AGE_MS = 365 * 24 * 60 * 60 * 1000;

export function readConsent(): ConsentChoice | null {
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as { choice?: string; at?: number };
    if ((v.choice !== "all" && v.choice !== "necessary") || typeof v.at !== "number") return null;
    if (Date.now() - v.at > MAX_AGE_MS) return null;
    return v.choice;
  } catch {
    return null;
  }
}

export function saveConsent(choice: ConsentChoice | null) {
  try {
    if (choice) window.localStorage.setItem(CONSENT_KEY, JSON.stringify({ choice, at: Date.now() }));
    else window.localStorage.removeItem(CONSENT_KEY);
  } catch {
    // storage blocked: the banner simply shows again next time
  }
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeConsent(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
