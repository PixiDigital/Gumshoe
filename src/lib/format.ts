export function fmtPrice(n: number | null): string {
  if (n === null) return "–";
  if (n === 0) return "$0";
  if (n >= 1) return `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
  if (n >= 0.01) return `$${n.toFixed(4)}`;
  return `$${n.toPrecision(3)}`;
}

export function fmtUsd(n: number | null): string {
  if (n === null) return "–";
  return `$${Intl.NumberFormat("en-US", { notation: n >= 10_000 ? "compact" : "standard", maximumFractionDigits: n >= 10_000 ? 1 : 0 }).format(n)}`;
}

export function fmtPct(n: number | null, signed = true): string {
  if (n === null) return "–";
  const s = Math.abs(n) >= 10 ? Math.round(n).toString() : n.toFixed(1);
  return `${signed && n > 0 ? "+" : ""}${s}%`;
}

export function fmtCount(n: number | null): string {
  return n === null ? "–" : n.toLocaleString("en-US");
}

export function timeAgo(iso: string | null): string {
  if (!iso) return "unknown";
  const ms = Date.now() - Date.parse(iso);
  if (!Number.isFinite(ms)) return "unknown";
  const h = ms / 3_600_000;
  if (h < 1) return "less than an hour ago";
  if (h < 1.5) return "1 hour ago";
  if (h < 48) return `${Math.round(h)} hours ago`;
  const d = Math.round(h / 24);
  if (d < 60) return `${d} days ago`;
  const m = Math.round(d / 30);
  if (m < 24) return `${m} months ago`;
  return `${Math.round(d / 365)} years ago`;
}

/** "$BONK" from "BONK" or "$BONK" (some tokens already carry the "$" on chain). */
export function ticker(symbol: string): string {
  return `$${symbol.replace(/^\$+/, "")}`;
}

export function changeClass(n: number | null): string {
  if (n === null || n === 0) return "";
  return n > 0 ? "up" : "down";
}
