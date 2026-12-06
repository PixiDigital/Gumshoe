"use client";

/**
 * Live swap ticks in the browser, shared per page: every component that asks for the same
 * stream (chart, header price, tables) uses one connection. Streams close while the tab is
 * hidden and reopen when it is visible again.
 */

export type LiveTick = { pool: string; t: number; p: number; v: number; k: "buy" | "sell" };
export type LiveState = "connecting" | "live" | "unavailable";
type Listener = { onTick: (t: LiveTick) => void; onState?: (s: LiveState) => void };

type Hub = { query: string; es: EventSource | null; state: LiveState; listeners: Set<Listener>; unavailable: boolean };
const hubs = new Map<string, Hub>();

function setState(h: Hub, s: LiveState) {
  h.state = s;
  h.listeners.forEach((l) => l.onState?.(s));
}

function open(h: Hub) {
  if (h.es || h.unavailable || document.hidden) return;
  const es = new EventSource(`/api/terminal/stream?${h.query}`);
  h.es = es;
  setState(h, "connecting");
  es.addEventListener("ready", () => setState(h, "live"));
  es.addEventListener("tick", (ev) => {
    let t: LiveTick;
    try {
      t = JSON.parse((ev as MessageEvent<string>).data) as LiveTick;
    } catch {
      return;
    }
    h.listeners.forEach((l) => l.onTick(t));
  });
  es.addEventListener("unavailable", () => {
    h.unavailable = true;
    close(h);
    setState(h, "unavailable");
  });
  // The browser reconnects by itself; listeners fall back to their regular updates meanwhile.
  es.onerror = () => setState(h, "connecting");
}

function close(h: Hub) {
  h.es?.close();
  h.es = null;
}

let visibilityHooked = false;
function hookVisibility() {
  if (visibilityHooked) return;
  visibilityHooked = true;
  document.addEventListener("visibilitychange", () => {
    hubs.forEach((h) => {
      if (document.hidden) {
        close(h);
        if (!h.unavailable) setState(h, "connecting");
      } else open(h);
    });
  });
}

/**
 * Subscribes to a stream (`pool=<address>`, `tab=...`, `explore=...`). Returns the unsubscribe
 * function; the connection closes when its last listener leaves.
 */
export function subscribeLive(query: string, onTick: Listener["onTick"], onState?: Listener["onState"]): () => void {
  hookVisibility();
  let h = hubs.get(query);
  if (!h) {
    h = { query, es: null, state: "connecting", listeners: new Set(), unavailable: false };
    hubs.set(query, h);
  }
  const hub = h;
  const l: Listener = { onTick, onState };
  hub.listeners.add(l);
  onState?.(hub.state);
  open(hub);
  return () => {
    hub.listeners.delete(l);
    if (hub.listeners.size === 0) {
      close(hub);
      hubs.delete(query);
    }
  };
}
