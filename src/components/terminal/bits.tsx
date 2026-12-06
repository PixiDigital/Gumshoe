import { fmtPrice } from "@/lib/format";

/** Small shared pieces for the terminal. */

export function Pct({ v, bold }: { v: number | null; bold?: boolean }) {
  if (v === null) return <span className="muted">–</span>;
  const cls = v > 0 ? "up" : v < 0 ? "down" : "muted";
  const text = `${v > 0 ? "+" : ""}${Math.abs(v) >= 1000 ? Math.round(v).toLocaleString("en-US") : v.toFixed(1)}%`;
  return <span className={cls}>{bold ? <b>{text}</b> : text}</span>;
}

export function age(iso: string | null, now = Date.now()): string {
  if (!iso) return "–";
  const s = Math.max(0, (now - Date.parse(iso)) / 1000);
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))}m`;
  if (s < 86400) return `${Math.round(s / 3600)}h`;
  if (s < 86400 * 60) return `${Math.round(s / 86400)}d`;
  if (s < 86400 * 730) return `${Math.round(s / (86400 * 30))}mo`;
  return `${Math.round(s / (86400 * 365))}y`;
}

export function compact(n: number | null): string {
  if (n === null) return "–";
  const a = Math.abs(n);
  if (a >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (a >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (a >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

export function TokenIcon({ src, symbol, size = 26 }: { src: string | null | undefined; symbol: string; size?: number }) {
  return src ? (
    <img src={src} alt="" width={size} height={size} loading="lazy" className="tok-ico" />
  ) : (
    <span className="token-fallback tok-ico" style={{ width: size, height: size }} aria-hidden>
      {symbol.slice(0, 1)}
    </span>
  );
}

export { fmtPrice };
