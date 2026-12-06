/** Portfolio math (pure, runs in the browser and in tests). */

export type Position = {
  address: string;
  symbol: string;
  name: string;
  image: string | null;
  amount: number;
  /** What the user paid per token, in USD. */
  buyPrice: number;
  addedAt: string;
};

export type PositionView = Position & { price: number | null; value: number | null; cost: number; pnl: number | null; pnlPct: number | null };

export function viewPosition(p: Position, price: number | null): PositionView {
  const cost = p.amount * p.buyPrice;
  const value = price === null ? null : p.amount * price;
  const pnl = value === null ? null : value - cost;
  const pnlPct = pnl === null || cost <= 0 ? null : (pnl / cost) * 100;
  return { ...p, price, value, cost, pnl, pnlPct };
}

export function totals(rows: PositionView[]): { value: number; cost: number; pnl: number; pnlPct: number | null; unpriced: number } {
  const priced = rows.filter((r) => r.value !== null);
  const value = priced.reduce((s, r) => s + (r.value ?? 0), 0);
  const cost = priced.reduce((s, r) => s + r.cost, 0);
  const pnl = value - cost;
  return { value, cost, pnl, pnlPct: cost > 0 ? (pnl / cost) * 100 : null, unpriced: rows.length - priced.length };
}

/** Validates data read back from browser storage; drops anything malformed. */
export function sanitizePositions(raw: unknown): Position[] {
  if (!Array.isArray(raw)) return [];
  const out: Position[] = [];
  for (const x of raw) {
    if (!x || typeof x !== "object") continue;
    const r = x as Record<string, unknown>;
    if (typeof r.address !== "string" || !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(r.address)) continue;
    const amount = Number(r.amount);
    const buyPrice = Number(r.buyPrice);
    if (!Number.isFinite(amount) || amount <= 0 || !Number.isFinite(buyPrice) || buyPrice < 0) continue;
    out.push({
      address: r.address,
      symbol: typeof r.symbol === "string" ? r.symbol.slice(0, 20) : "?",
      name: typeof r.name === "string" ? r.name.slice(0, 60) : "",
      image: typeof r.image === "string" && /^https:\/\//.test(r.image) ? r.image : null,
      amount,
      buyPrice,
      addedAt: typeof r.addedAt === "string" ? r.addedAt : new Date(0).toISOString(),
    });
  }
  return out.slice(0, 200);
}
