"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useWalletSession } from "@/components/wallet/WalletProvider";
import { fmtPct, fmtPrice, fmtUsd, ticker } from "@/lib/format";
import { sanitizePositions, totals, viewPosition, type Position } from "@/lib/portfolio";

const STORAGE_KEY = "gumshoe.portfolio.v1";
const REFRESH_MS = 60_000;

type Found = { address: string; symbol: string; name: string; image: string | null };
type PriceMap = Record<string, { priceUsd: number | null; symbol: string | null; name: string | null; image: string | null }>;

function load(): Position[] {
  try {
    return sanitizePositions(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]"));
  } catch {
    return [];
  }
}

function save(list: Position[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* storage full or blocked: keep working in memory */
  }
}

function pnlClass(n: number | null): string {
  if (n === null || n === 0) return "";
  return n > 0 ? "up" : "down";
}

export function Portfolio() {
  const { session, openConnect } = useWalletSession();
  const [positions, setPositions] = useState<Position[]>([]);
  const [ready, setReady] = useState(false);
  const [prices, setPrices] = useState<PriceMap>({});
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    // Browser storage is only available after mount.
    const stored = load();
    queueMicrotask(() => {
      setPositions(stored);
      setReady(true);
    });
  }, []);

  const update = useCallback((next: Position[]) => {
    setPositions(next);
    save(next);
  }, []);

  const mintsKey = useMemo(() => [...new Set(positions.map((p) => p.address))].sort().join(","), [positions]);

  useEffect(() => {
    if (!mintsKey) return;
    let alive = true;
    const pull = async () => {
      try {
        const res = await fetch(`/api/prices?mints=${mintsKey}`, { cache: "no-store" });
        const body = (await res.json()) as { prices?: PriceMap; at?: string; error?: string };
        if (!alive) return;
        if (!res.ok) {
          setNotice(body.error || "Prices are unavailable right now.");
          return;
        }
        setPrices(body.prices ?? {});
        setUpdatedAt(body.at ?? null);
        setNotice("");
      } catch {
        if (alive) setNotice("Prices are unavailable right now.");
      }
    };
    pull();
    const t = setInterval(pull, REFRESH_MS);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [mintsKey]);

  const rows = positions.map((p) => viewPosition(p, prices[p.address]?.priceUsd ?? null));
  const sum = totals(rows);

  async function importWallet() {
    setNotice("Reading your wallet…");
    try {
      const res = await fetch("/api/wallet/holdings", { cache: "no-store" });
      const body = (await res.json()) as { tokens?: (Found & { amount: number; priceUsd: number | null })[]; error?: string };
      if (!res.ok || !body.tokens) throw new Error(body.error || "Could not read your wallet.");
      const now = new Date().toISOString();
      const existing = new Set(positions.map((p) => p.address));
      const added = body.tokens
        .filter((t) => !existing.has(t.address) && t.amount > 0)
        .map((t) => ({ address: t.address, symbol: t.symbol, name: t.name, image: t.image, amount: t.amount, buyPrice: t.priceUsd ?? 0, addedAt: now }));
      update([...positions, ...added]);
      setNotice(
        added.length
          ? `Added ${added.length} tokens at today's price. Edit the buy price to see your real profit or loss.`
          : "Nothing new to add from your wallet.",
      );
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Could not read your wallet.");
    }
  }

  return (
    <div className="stack">
      <div className="stats-grid">
        <div className="panel stat">
          <p className="label">Value now</p>
          <b>{fmtUsd(sum.value)}</b>
          <span className="muted tiny">{updatedAt ? `Live · updated ${new Date(updatedAt).toLocaleTimeString()}` : "Live prices"}</span>
        </div>
        <div className="panel stat">
          <p className="label">You paid</p>
          <b>{fmtUsd(sum.cost)}</b>
        </div>
        <div className="panel stat">
          <p className="label">Profit / loss</p>
          <b className={pnlClass(sum.pnl)}>
            {sum.pnl >= 0 ? "+" : "−"}
            {fmtUsd(Math.abs(sum.pnl))}
          </b>
          <span className={`tiny ${pnlClass(sum.pnl)}`}>{fmtPct(sum.pnlPct)}</span>
        </div>
      </div>

      <AddPosition onAdd={(p) => update([...positions.filter((x) => x.address !== p.address), p])} />

      <div className="actions" style={{ alignItems: "center" }}>
        {session?.wallet ? (
          <button className="btn btn-sm" onClick={importWallet}>
            Import from my wallet
          </button>
        ) : (
          <button className="btn btn-sm" onClick={openConnect}>
            Connect wallet to import holdings
          </button>
        )}
        <span className="muted tiny">Saved only in this browser. Nothing is sent to our server except the token list to fetch prices.</span>
      </div>
      {notice ? (
        <p className="notice" role="status">
          {notice}
        </p>
      ) : null}

      <section className="panel" aria-labelledby="pos-title">
        <div className="panel-title">
          <h2 id="pos-title" className="label">
            Positions
          </h2>
        </div>
        {!ready ? null : rows.length === 0 ? (
          <p className="muted">No positions yet. Add a token above or import your wallet.</p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Token</th>
                  <th className="r">Amount</th>
                  <th className="r">Buy price ($)</th>
                  <th className="r hide-sm">Price now</th>
                  <th className="r hide-sm">Value</th>
                  <th className="r">Profit / loss</th>
                  <th className="r" aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.address}>
                    <td>
                      <span className="token-cell">
                        {r.image ? (
                          // Token logos come from CoinGecko's CDN.
                          <img src={r.image} alt="" width={24} height={24} loading="lazy" />
                        ) : (
                          <span className="token-fallback" aria-hidden>
                            {r.symbol.slice(0, 1)}
                          </span>
                        )}
                        <span>
                          <Link className="cell-title row-link" style={{ display: "block" }} href={`/t/${r.address}`} prefetch={false}>
                            ${r.symbol}
                          </Link>
                          <span className="cell-sub" style={{ display: "block" }}>
                            {r.name}
                          </span>
                        </span>
                      </span>
                    </td>
                    <td className="r">
                      <NumberCell value={r.amount} label={`Amount of ${r.symbol}`} onChange={(v) => update(positions.map((p) => (p.address === r.address ? { ...p, amount: v } : p)))} />
                    </td>
                    <td className="r">
                      <NumberCell value={r.buyPrice} label={`Buy price of ${r.symbol} in USD`} onChange={(v) => update(positions.map((p) => (p.address === r.address ? { ...p, buyPrice: v } : p)))} />
                    </td>
                    <td className="r num hide-sm">{fmtPrice(r.price)}</td>
                    <td className="r num hide-sm">{fmtUsd(r.value)}</td>
                    <td className={`r num ${pnlClass(r.pnl)}`}>
                      {r.pnl === null ? "–" : `${r.pnl >= 0 ? "+" : "−"}${fmtUsd(Math.abs(r.pnl))}`}
                      <span className="tiny" style={{ display: "block" }}>
                        {fmtPct(r.pnlPct)}
                      </span>
                    </td>
                    <td className="r">
                      <button className="btn btn-sm btn-ghost" aria-label={`Remove ${r.symbol}`} onClick={() => update(positions.filter((p) => p.address !== r.address))}>
                        ✕
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function NumberCell({ value, label, prefix, onChange }: { value: number; label: string; prefix?: string; onChange: (v: number) => void }) {
  const [text, setText] = useState(String(value));
  return (
    <span className="num-cell">
      {prefix ? <span className="muted">{prefix}</span> : null}
      <input
        aria-label={label}
        inputMode="decimal"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => {
          const n = Number(text.replace(",", "."));
          if (Number.isFinite(n) && n >= 0) onChange(n);
          else setText(String(value));
        }}
      />
    </span>
  );
}

function AddPosition({ onAdd }: { onAdd: (p: Position) => void }) {
  const [q, setQ] = useState("");
  const [found, setFound] = useState<Found[]>([]);
  const [pick, setPick] = useState<Found | null>(null);
  const [amount, setAmount] = useState("");
  const [buy, setBuy] = useState("");
  const [msg, setMsg] = useState("");

  async function search(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setPick(null);
    try {
      const res = await fetch(`/api/lookup?q=${encodeURIComponent(q)}`);
      const body = (await res.json()) as { tokens?: Found[]; error?: string };
      if (!res.ok) throw new Error(body.error || "Search failed.");
      setFound(body.tokens ?? []);
      if (!body.tokens?.length) setMsg("No Solana token found. Try the token address.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Search failed.");
    }
  }

  async function choose(t: Found) {
    setPick(t);
    setFound([]);
    try {
      const res = await fetch(`/api/prices?mints=${t.address}`);
      const body = (await res.json()) as { prices?: PriceMap };
      const p = body.prices?.[t.address];
      if (p) {
        setPick({ ...t, symbol: t.symbol || p.symbol || "?", name: t.name || p.name || "", image: t.image || p.image });
        if (p.priceUsd !== null) setBuy(String(p.priceUsd));
      }
    } catch {
      /* the user can still type a buy price */
    }
  }

  function add(e: React.FormEvent) {
    e.preventDefault();
    if (!pick) return;
    const a = Number(amount.replace(",", "."));
    const b = Number(buy.replace(",", "."));
    if (!Number.isFinite(a) || a <= 0) return setMsg("Enter how many tokens you hold.");
    if (!Number.isFinite(b) || b < 0) return setMsg("Enter the price you paid per token in USD.");
    onAdd({ address: pick.address, symbol: pick.symbol || "?", name: pick.name, image: pick.image, amount: a, buyPrice: b, addedAt: new Date().toISOString() });
    setPick(null);
    setQ("");
    setAmount("");
    setBuy("");
    setMsg("");
  }

  return (
    <section className="panel stack" style={{ gap: 12 }} aria-labelledby="add-title">
      <h2 id="add-title" className="label">
        Add a position
      </h2>
      {!pick ? (
        <form className="wallet-search" onSubmit={search}>
          <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Token ticker or address, e.g. BONK" maxLength={64} required />
          <button className="btn btn-primary" type="submit">
            Find
          </button>
        </form>
      ) : (
        <form className="add-form" onSubmit={add}>
          <span className="pill">
            ${pick.symbol || "?"} {pick.name ? `· ${pick.name}` : ""}
          </span>
          <label>
            <span className="label">Amount</span>
            <input className="input" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="1000" required />
          </label>
          <label>
            <span className="label">Buy price (USD per token)</span>
            <input className="input" inputMode="decimal" value={buy} onChange={(e) => setBuy(e.target.value)} placeholder="0.00002" required />
          </label>
          <button className="btn btn-primary" type="submit">
            Add
          </button>
          <button className="btn btn-ghost" type="button" onClick={() => setPick(null)}>
            Cancel
          </button>
        </form>
      )}
      {found.length ? (
        <div className="wallet-list">
          {found.map((t) => (
            <button key={t.address} className="wallet-option" onClick={() => choose(t)}>
              <span className="wallet-name">
                {t.symbol ? ticker(t.symbol) :t.address.slice(0, 6) + "…"} <span className="muted">{t.name}</span>
              </span>
              <span className="muted">Select</span>
            </button>
          ))}
        </div>
      ) : null}
      {msg ? (
        <p className="muted tiny" role="status">
          {msg}
        </p>
      ) : null}
    </section>
  );
}
