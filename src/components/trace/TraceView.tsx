"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useWalletSession } from "@/components/wallet/WalletProvider";
import { CopyPill } from "@/components/CopyPill";
import { CrossChainView } from "./CrossChainView";
import { MoneyMap, type LiveMove } from "./MoneyMap";
import { ScanView } from "./ScanView";
import type { AssetInfo, Destination, FlowView, NodeStatus, ScanResult, TraceNode, TraceResult } from "@/lib/trace/engine";
import { incidentFor } from "@/lib/trace/incidents";
import type { Amount } from "@/lib/trace/parse";
import type { Label } from "@/lib/trace/labels";

const SOLSCAN_ACCOUNT = (a: string) => `https://solscan.io/account/${a}`;
const SOLSCAN_TX = (s: string) => `https://solscan.io/tx/${s}`;
const LIVE_MAX_MS = 60 * 60 * 1000;
const LIVE_EVERY_MS = 15_000;

function short(a: string): string {
  return a.length > 10 ? `${a.slice(0, 4)}…${a.slice(-4)}` : a;
}

function usd(n: number): string {
  if (!n) return "$0";
  const sign = n < 0 ? "−" : "";
  const abs = Math.abs(n);
  if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(2)}M`;
  if (abs >= 1e4) return `${sign}$${Math.round(abs / 1e3).toLocaleString("en-US")}K`;
  return `${sign}$${abs.toLocaleString("en-US", { maximumFractionDigits: abs < 1 ? 2 : 0 })}`;
}

function qty(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (abs >= 1000) return Math.round(n).toLocaleString("en-US");
  return n.toLocaleString("en-US", { maximumFractionDigits: abs < 1 ? 6 : 2 });
}

function when(t: number | null): string {
  if (t === null) return "–";
  return new Date(t * 1000).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "UTC" }) + " UTC";
}

function sym(assets: Record<string, AssetInfo>, asset: string): string {
  return assets[asset]?.symbol ?? `${asset.slice(0, 4)}…`;
}

function Amounts({ list, assets }: { list: Amount[]; assets: Record<string, AssetInfo> }) {
  if (!list.length) return <span className="muted">–</span>;
  return (
    <>
      {list.map((a, i) => (
        <span key={a.asset} className="nowrap">
          {i ? ", " : ""}
          {qty(a.amount)} {sym(assets, a.asset)}
        </span>
      ))}
    </>
  );
}

function Addr({ address, label, trace = true }: { address: string; label: Label | null; trace?: boolean }) {
  return (
    <span className="trace-addr">
      {label ? <span className={`trace-tag tag-${label.kind}`}>{label.name}</span> : null}
      <a className="mono" href={SOLSCAN_ACCOUNT(address)} target="_blank" rel="noopener noreferrer" title="Open on Solscan">
        {short(address)} ↗
      </a>
      {trace && !label ? (
        <Link className="trace-follow" href={`/trace?q=${address}`} prefetch={false} title="Trace this wallet">
          trace
        </Link>
      ) : null}
    </span>
  );
}

const STATUS: Record<NodeStatus, { text: (n: { label: Label | null; depositOf: string | null }) => string; cls: string }> = {
  exchange: { text: (n) => `At ${n.label?.name ?? "an exchange"}`, cls: "st-exchange" },
  deposit: { text: (n) => `Likely a ${n.depositOf} deposit address`, cls: "st-deposit" },
  bridge: { text: (n) => `Left Solana via ${n.label?.name ?? "a bridge"}`, cls: "st-bridge" },
  service: { text: (n) => `${n.label?.name ?? "A protocol"}`, cls: "st-service" },
  holding: { text: () => "Still here, not moved", cls: "st-holding" },
  moved: { text: () => "Sent on", cls: "st-moved" },
  busy: { text: () => "Too busy to follow (bot or service)", cls: "st-busy" },
  not_traced: { text: () => "Not followed further", cls: "st-open" },
};

function StatusChip({ node }: { node: { status: NodeStatus; label: Label | null; depositOf: string | null } }) {
  const s = STATUS[node.status];
  return <span className={`trace-status ${s.cls}`}>{s.text(node)}</span>;
}

const KIND_TEXT: Record<FlowView["kind"], string> = { send: "Sent", receive: "Received", swap: "Swap", bridge: "Bridged out", other: "Other" };

function TreeNode({ node, assets }: { node: TraceNode; assets: Record<string, AssetInfo> }) {
  return (
    <li>
      <div className="trace-node">
        <Addr address={node.address} label={node.label} />
        <span className="trace-node-amt">
          <Amounts list={node.received} assets={assets} />
          <b>{usd(node.usd)}</b>
        </span>
        <StatusChip node={node} />
      </div>
      {node.children.length ? (
        <ul>
          {node.children.map((c) => (
            <TreeNode key={`${node.address}-${c.address}`} node={c} assets={assets} />
          ))}
          {node.otherCount ? (
            <li className="muted tiny">
              + {node.otherCount} smaller recipients, {usd(node.otherUsd)} in total
            </li>
          ) : null}
        </ul>
      ) : null}
    </li>
  );
}

function download(result: TraceResult) {
  const blob = new Blob([JSON.stringify({ source: "gumshoe-app.fun/trace", note: "Public Solana chain data. Values at the prices of the time of the trace.", ...result }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `gumshoe-trace-${result.target.slice(0, 12)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function Live({ address, start, assets: baseAssets, onMoves }: { address: string; start: string | null; assets: Record<string, AssetInfo>; onMoves: (m: LiveMove[]) => void }) {
  const [on, setOn] = useState(true);
  const [moves, setMoves] = useState<FlowView[]>([]);
  const [assets, setAssets] = useState(baseAssets);
  const assetsRef = useRef(baseAssets);
  const [lastCheck, setLastCheck] = useState<number | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const after = useRef<string | null>(start);
  const startedAt = useRef(0);
  const unseen = useRef(0);

  const poll = useCallback(async () => {
    if (document.visibilityState !== "visible") return;
    if (Date.now() - startedAt.current > LIVE_MAX_MS) {
      setOn(false);
      setNote("Live tracking paused after one hour. Turn it on again to keep watching.");
      return;
    }
    try {
      const qs = new URLSearchParams({ address, ...(after.current ? { after: after.current } : {}) });
      const res = await fetch(`/api/trace/live?${qs}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { moves: FlowView[]; newest: string | null; assets: Record<string, AssetInfo> };
      setLastCheck(Date.now());
      if (data.newest) after.current = data.newest;
      if (data.moves?.length) {
        setAssets((a) => ({ ...a, ...data.assets }));
        setMoves((m) => [...data.moves, ...m].slice(0, 50));
        const known = (assetsRef.current = { ...assetsRef.current, ...data.assets });
        onMoves(
          data.moves
            .filter((m) => m.counterparty && m.sent.length)
            .map((m) => ({
              id: m.signature,
              from: address,
              chain: "solana",
              to: m.counterparty!,
              toName: m.counterpartyLabel?.name ?? null,
              toKind: m.counterpartyLabel?.kind ?? null,
              amount: m.sent.slice(0, 2).map((x) => `${qty(x.amount)} ${known[x.asset]?.symbol ?? x.asset.slice(0, 4)}`).join(", "),
              usd: m.usd,
              time: m.time,
            })),
        );
        unseen.current += data.moves.length;
        document.title = `(${unseen.current}) New moves · Gumshoe trace`;
      }
    } catch {
      // Network hiccup: the next poll tries again.
    }
  }, [address, onMoves]);

  useEffect(() => {
    if (!on) return;
    startedAt.current = Date.now();
    const id = setInterval(poll, LIVE_EVERY_MS);
    const onFocus = () => {
      unseen.current = 0;
      document.title = "Track & trace · Gumshoe";
    };
    window.addEventListener("focus", onFocus);
    return () => {
      clearInterval(id);
      window.removeEventListener("focus", onFocus);
    };
  }, [on, poll]);

  return (
    <section className="panel trace-live" aria-labelledby="live-title">
      <div className="panel-title" style={{ justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <h2 id="live-title" className="label">
          <span className={`live-dot${on ? " on" : ""}`} aria-hidden /> Live tracking {on ? "on" : "off"}
        </h2>
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => {
            setNote(null);
            setOn((v) => !v);
          }}
        >
          {on ? "Pause" : "Watch live"}
        </button>
      </div>
      <p className="muted tiny" style={{ margin: 0 }}>
        {on
          ? `Checking this wallet for new moves every ${LIVE_EVERY_MS / 1000} seconds while this page is open.${lastCheck ? ` Last check ${new Date(lastCheck).toLocaleTimeString("en-GB")}.` : ""}`
          : "Turn it on to see new moves of this wallet as they happen."}
      </p>
      {note ? <p className="notice">{note}</p> : null}
      {moves.length ? (
        <div className="table-wrap">
          <table className="table">
            <tbody>
              {moves.map((m) => (
                <tr key={m.signature} className="trace-new">
                  <td className="nowrap">{when(m.time)}</td>
                  <td>{KIND_TEXT[m.kind]}</td>
                  <td>
                    <Amounts list={m.sent.length ? m.sent : m.received} assets={assets} />
                  </td>
                  <td>{m.counterparty ? <Addr address={m.counterparty} label={m.counterpartyLabel} /> : <span className="muted">–</span>}</td>
                  <td className="r">
                    <a href={SOLSCAN_TX(m.signature)} target="_blank" rel="noopener noreferrer">
                      tx ↗
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : on ? (
        <p className="muted tiny" style={{ margin: 0 }}>
          No new moves yet.
        </p>
      ) : null}
    </section>
  );
}

export function IncidentBanner({ address }: { address: string }) {
  const hit = incidentFor(address);
  if (!hit) return null;
  const { incident, role } = hit;
  const text =
    role === "attacker"
      ? `This is the attacker wallet named in the ${incident.name} (${incident.date}).`
      : role === "protocol"
        ? `This is ${incident.protocol.name}'s program, hit in the ${incident.name} (${incident.date}).`
        : role === "exploit"
          ? `This is the exploit transaction of the ${incident.name} (${incident.date}).`
          : `This wallet got money from the ${incident.name} (${incident.date}).`;
  return (
    <section className="notice scan-incident stack" style={{ gap: 6 }} aria-label="Known incident">
      <strong>{text}</strong>
      <span className="tiny">
        Attacker wallet:{" "}
        <Link href={`/trace?q=${incident.attacker}&mode=wallet`} prefetch={false} className="mono">
          {incident.attacker}
        </Link>{" "}
        · Sources:{" "}
        {incident.sources.map((src, i) => (
          <span key={src.name}>
            {i ? ", " : ""}
            {src.url ? (
              <a href={src.url} target="_blank" rel="noopener noreferrer">
                {src.name} ↗
              </a>
            ) : (
              src.name
            )}
          </span>
        ))}
      </span>
    </section>
  );
}

export function TraceView({ target, mode = null, at = null }: { target: string; mode?: "scan" | "wallet" | null; at?: number | null }) {
  const { session } = useWalletSession();
  const [result, setResult] = useState<TraceResult | null>(null);
  const [meta, setMeta] = useState<{ left: number; perDay: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [limit, setLimit] = useState<number | null>(null);
  const [busy, setBusy] = useState(true);

  const [attempt, setAttempt] = useState(0);
  const [more, setMore] = useState(false);
  const [scan, setScan] = useState<ScanResult | null>(null);
  const [before, setBefore] = useState<string | null>(null);
  // A scan cut short by a slow RPC continues by itself a few times: what it read is cached.
  const autoMore = useRef(0);
  // New moves found by live tracking (Solana and the other chain), drawn on the map as they come.
  const [liveMoves, setLiveMoves] = useState<LiveMove[]>([]);
  const addLive = useCallback((list: LiveMove[]) => {
    setLiveMoves((prev) => {
      const seen = new Set(prev.map((m) => m.id));
      return [...list.filter((m) => !seen.has(m.id)), ...prev].slice(0, 30);
    });
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      let next: { result?: TraceResult; scan?: ScanResult; meta?: { left: number; perDay: number }; error?: string; limit?: number } = {};
      try {
        const res = await fetch("/api/trace", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ target, more, mode, at: before ? null : at, before }) });
        const data = await res.json().catch(() => ({}));
        if (data.reason === "limit") next = { limit: data.perDay ?? 30 };
        else if (!res.ok) next = { error: data.error ?? "We could not finish this trace right now." };
        else next = { result: data.result, scan: data.scan, meta: { left: data.left, perDay: data.perDay } };
      } catch {
        next = { error: "Could not reach Gumshoe. Check your connection and try again." };
      }
      if (!alive) return;
      setResult(next.result ?? null);
      setScan(next.scan ?? null);
      if (next.scan?.partial && autoMore.current < 3) {
        autoMore.current++;
        setMore(true);
        setAttempt((n) => n + 1);
        return;
      }
      setMeta(next.meta ?? null);
      setError(next.error ?? null);
      setLimit(next.limit ?? null);
      setBusy(false);
    })();
    return () => {
      alive = false;
    };
    // Connecting a wallet counts traces under the wallet instead of the IP: run again then.
  }, [target, mode, at, before, attempt, more, session?.wallet]);

  const retry = () => {
    setBusy(true);
    setAttempt((n) => n + 1);
  };
  const goFurther = () => {
    setBusy(true);
    setMore(true);
    setAttempt((n) => n + 1);
  };

  if (busy)
    return (
      <div className="panel trace-loading" role="status">
        <span className="spinner" aria-hidden /> Reading transactions and following the money, also across bridges to other chains. This can take up to a minute.
      </div>
    );
  if (limit !== null)
    return (
      <div className="panel">
        <p style={{ margin: 0 }}>You used all {limit} free traces for today. They come back tomorrow. Traces you already opened today still open for free.</p>
      </div>
    );
  if (error)
    return (
      <div className="notice warn stack" role="alert">
        <span>{error}</span>
        <button type="button" className="btn btn-sm" onClick={retry}>
          Try again
        </button>
      </div>
    );
  if (scan)
    return (
      <div className="stack">
        <IncidentBanner address={target} />
        <ScanView
          scan={scan}
          left={meta ? `${meta.left} of ${meta.perDay} traces left today.` : null}
          onOlder={(b) => {
            autoMore.current = 0;
            setBusy(true);
            setBefore(b);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      </div>
    );
  if (!result) return null;

  const a = result.assets;
  const r = result;
  return (
    <div className="stack trace-result">
      <IncidentBanner address={r.kind === "transaction" ? r.target : r.root} />
      <section className="panel stack" style={{ gap: 10 }}>
        <div className="actions" style={{ alignItems: "center", justifyContent: "space-between" }}>
          <div className="actions" style={{ alignItems: "center" }}>
            <span className="label">{r.kind === "transaction" ? "Signer of the transaction" : "Wallet"}</span>
            {r.rootLabel ? <span className={`trace-tag tag-${r.rootLabel.kind}`}>{r.rootLabel.name}</span> : null}
            <CopyPill value={r.root} label={short(r.root)} />
            <a className="pill" href={SOLSCAN_ACCOUNT(r.root)} target="_blank" rel="noopener noreferrer">
              Solscan ↗
            </a>
          </div>
          <div className="actions">
            {r.kind === "wallet" ? (
              <Link className="btn btn-sm" href={`/trace?q=${r.root}&mode=scan`} prefetch={false} title="For a protocol vault or treasury: list the wallets that took money from it">
                Scan as a project
              </Link>
            ) : null}
            <button type="button" className="btn btn-sm" onClick={() => download(r)}>
              Download evidence (JSON)
            </button>
          </div>
        </div>
        <p className="muted tiny" style={{ margin: 0 }}>
          Read {r.activity.scanned} transactions{r.activity.hasMore ? ` (the newest ${r.limits.txs}; older ones are not included)` : ""}, followed the money up to {r.limits.depth} hops.
          Values use today&apos;s prices. Checked {new Date(r.checkedAt).toLocaleString("en-GB")}.
          {meta ? ` ${meta.left} of ${meta.perDay} traces left today.` : ""}
        </p>
        {r.partial ? (
          <div className="notice tiny actions" style={{ alignItems: "center", justifyContent: "space-between" }}>
            <span>Part of this trace ran out of time. What is shown is correct, but not everything was read yet. Continue to read the rest (it does not use another trace).</span>
            <button type="button" className="btn btn-sm btn-primary" onClick={goFurther}>
              Continue tracing
            </button>
          </div>
        ) : null}
      </section>

      {r.incident ? (
        <section className="panel" aria-labelledby="tx-title">
          <div className="panel-title" style={{ justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
            <h2 id="tx-title" className="label">
              What this transaction did
            </h2>
            <a className="pill" href={SOLSCAN_TX(r.incident.signature)} target="_blank" rel="noopener noreferrer">
              Transaction on Solscan ↗
            </a>
          </div>
          <p className="muted tiny">
            {when(r.incident.time)}
            {r.incident.flashLoan ? " · Flash loan: money borrowed and paid back inside this one transaction" : ""}
            {r.incident.programs.length ? ` · Programs: ${r.incident.programs.map((p) => p.label?.name ?? short(p.address)).join(", ")}` : ""}
          </p>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Account</th>
                  <th>Token</th>
                  <th className="r">Change</th>
                  <th className="r">Value</th>
                </tr>
              </thead>
              <tbody>
                {r.incident.changes.map((c, i) => (
                  <tr key={`${c.owner}-${c.asset}-${i}`}>
                    <td>
                      <Addr address={c.owner} label={c.label} />
                      {c.owner === r.incident?.signer ? <span className="trace-tag tag-signer">signer</span> : null}
                    </td>
                    <td>{sym(a, c.asset)}</td>
                    <td className={`r num ${c.amount < 0 ? "down" : "up"}`}>
                      {c.amount > 0 ? "+" : ""}
                      {qty(c.amount)}
                    </td>
                    <td className="r num">{c.usd ? usd(c.usd) : "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <div className="stats-grid">
        <div className="panel stat">
          <p className="label">Sent out</p>
          <b>{usd(r.totals.sentUsd)}</b>
          <span className="muted tiny">transfers to other wallets</span>
        </div>
        <div className={`panel stat${r.totals.bridgedUsd ? " stat-high" : ""}`}>
          <p className="label">Left Solana</p>
          <b>{usd(r.totals.bridgedUsd)}</b>
          <span className="muted tiny">through bridges</span>
        </div>
        <div className={`panel stat${r.totals.toExchangesUsd ? " stat-high" : ""}`}>
          <p className="label">Sent to exchanges</p>
          <b>{usd(r.totals.toExchangesUsd)}</b>
          <span className="muted tiny">directly from this wallet</span>
        </div>
        <div className="panel stat">
          <p className="label">Still in the wallet</p>
          <b>{r.balance ? usd(r.balance.usd) : "–"}</b>
          <span className="muted tiny">{r.balance ? `${qty(r.balance.sol)} SOL` : "could not read"}</span>
        </div>
        {r.activity.flashLoans ? (
          <div className="panel stat stat-high">
            <p className="label">Flash loans</p>
            <b>{r.activity.flashLoans}</b>
            <span className="muted tiny">transactions with a flash loan</span>
          </div>
        ) : null}
      </div>

      <MoneyMap result={r} live moves={liveMoves} />

      <Live address={r.root} start={r.newestSignature} assets={a} onMoves={addLive} />

      <section className="panel" aria-labelledby="dest-title">
        <div className="panel-title">
          <h2 id="dest-title" className="label">
            Where the money is now
          </h2>
        </div>
        {r.destinations.length ? (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Wallet</th>
                  <th>Status</th>
                  <th className="hide-sm">Amount</th>
                  <th className="r">Value</th>
                </tr>
              </thead>
              <tbody>
                {r.destinations.map((d: Destination) => (
                  <tr key={d.address}>
                    <td>
                      <Addr address={d.address} label={d.label} />
                      <span className="muted tiny trace-hop"> · hop {d.depth}</span>
                    </td>
                    <td>
                      <StatusChip node={d} />
                    </td>
                    <td className="hide-sm">
                      <Amounts list={d.amounts} assets={a} />
                    </td>
                    <td className="r num">{usd(d.usd)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="muted">This wallet has not sent money to other wallets in the transactions we read.</p>
        )}
        <p className="muted tiny">
          An exchange knows who owns each of its deposit addresses. If money from a hack reached one, the protocol or the police can ask that exchange to freeze it.
        </p>
      </section>

      {r.crossChain ? <CrossChainView cc={r.crossChain} onMoves={addLive} /> : null}

      <section className="panel" aria-labelledby="tree-title">
        <div className="panel-title">
          <h2 id="tree-title" className="label">
            Money flow, hop by hop
          </h2>
        </div>
        <ul className="trace-tree">
          <TreeNode node={{ ...r.tree, received: [], usd: r.tree.sentOnUsd }} assets={a} />
        </ul>
      </section>

      <section className="panel" aria-labelledby="funder-title">
        <div className="panel-title">
          <h2 id="funder-title" className="label">
            Who funded this wallet
          </h2>
        </div>
        {r.funder ? (
          <p style={{ margin: 0 }}>
            The first SOL came from <Addr address={r.funder.address} label={r.funder.label} />
            {r.funder.sol !== null ? ` (${qty(r.funder.sol)} SOL` : ""}
            {r.funder.time ? `, ${when(r.funder.time)})` : r.funder.sol !== null ? ")" : ""}.{" "}
            {r.funder.signature ? (
              <a href={SOLSCAN_TX(r.funder.signature)} target="_blank" rel="noopener noreferrer">
                tx ↗
              </a>
            ) : null}
            {r.funder.label?.kind === "exchange" ? " That is an exchange withdrawal: the exchange knows which customer withdrew it." : ""}
          </p>
        ) : (
          <p className="muted" style={{ margin: 0 }}>
            Not found. The wallet is too old or too active to find its first deposit, or the first SOL came through a program.
          </p>
        )}
      </section>

      <section className="panel" aria-labelledby="timeline-title">
        <div className="panel-title">
          <h2 id="timeline-title" className="label">
            Every move ({r.timeline.length})
          </h2>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Time (UTC)</th>
                <th>What</th>
                <th>Amount</th>
                <th className="hide-sm">Other side</th>
                <th className="r">Value</th>
                <th className="r">Tx</th>
              </tr>
            </thead>
            <tbody>
              {r.timeline.map((m) => (
                <tr key={m.signature}>
                  <td className="nowrap tiny">{when(m.time)}</td>
                  <td>
                    {KIND_TEXT[m.kind]}
                    {m.via.length ? <span className="muted tiny"> via {m.via.join(", ")}</span> : null}
                    {m.flashLoan ? <span className="trace-tag tag-lending">flash loan</span> : null}
                  </td>
                  <td>
                    {m.kind === "swap" ? (
                      <>
                        <Amounts list={m.sent} assets={a} /> → <Amounts list={m.received} assets={a} />
                      </>
                    ) : (
                      <Amounts list={m.sent.length ? m.sent : m.received} assets={a} />
                    )}
                  </td>
                  <td className="hide-sm">{m.counterparty ? <Addr address={m.counterparty} label={m.counterpartyLabel} /> : <span className="muted">–</span>}</td>
                  <td className="r num">{m.usd ? usd(m.usd) : "–"}</td>
                  <td className="r">
                    <a href={SOLSCAN_TX(m.signature)} target="_blank" rel="noopener noreferrer">
                      ↗
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
