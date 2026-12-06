"use client";

import { useEffect, useState } from "react";
import { fmtPrice } from "@/lib/format";
import { subscribeLive } from "@/lib/live-client";

/**
 * A price that moves with every swap of `pool` (streamed from Solana). It shares the stream
 * with the chart on the same page, so it costs no extra connection.
 */
export function LivePrice({ pool, initial }: { pool: string | null; initial: number | null }) {
  const [live, setLive] = useState<{ p: number; dir: "up" | "down" | null; at: number } | null>(null);
  useEffect(() => {
    if (!pool) return;
    return subscribeLive(`pool=${pool}`, (t) =>
      setLive((prev) => {
        const ref = prev?.p ?? initial;
        const dir = ref === null ? null : t.p > ref ? "up" : t.p < ref ? "down" : (prev?.dir ?? null);
        return { p: t.p, dir, at: t.t };
      }),
    );
  }, [pool, initial]);
  if (!live) return <>{fmtPrice(initial)}</>;
  return (
    <span key={live.at} className={`tick ${live.dir ?? ""}`}>
      {fmtPrice(live.p)}
    </span>
  );
}
