"use client";

import { useEffect, useState } from "react";
import { changeClass, fmtPct, fmtPrice } from "@/lib/format";

const REFRESH_MS = 15_000;

/** The big price on a coin page: reloads every 15 s and flashes green or orange when it moves. */
export function LiveCoinPrice({ id, initial, initialChange }: { id: string; initial: number | null; initialChange: number | null }) {
  const [state, setState] = useState({ price: initial, change: initialChange, dir: null as "up" | "down" | null, at: 0 });

  useEffect(() => {
    let alive = true;
    const reload = async () => {
      if (document.hidden) return;
      try {
        const res = await fetch(`/api/coin?id=${encodeURIComponent(id)}`, { cache: "no-store" });
        if (!res.ok) return;
        const p = (await res.json()) as { price: number | null; change24h: number | null };
        if (!alive || p.price === null) return;
        setState((s) =>
          s.price === p.price
            ? { ...s, change: p.change24h ?? s.change }
            : { price: p.price, change: p.change24h ?? s.change, dir: s.price !== null && p.price! > s.price ? "up" : "down", at: Date.now() },
        );
      } catch {
        /* keep the last price */
      }
    };
    const timer = setInterval(reload, REFRESH_MS);
    const onVisible = () => !document.hidden && reload();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      alive = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [id]);

  return (
    <div className="coin-price">
      <span key={state.at} className={`display num ${state.at ? `tick ${state.dir ?? ""}` : ""}`}>
        {fmtPrice(state.price)}
      </span>
      <span className={`num ${changeClass(state.change)}`}>
        <b>{fmtPct(state.change)}</b> 24h
      </span>
    </div>
  );
}
