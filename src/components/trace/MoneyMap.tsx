"use client";

import type { CrossChain, EvmNode } from "@/lib/trace/crosschain";
import type { AssetInfo, TraceNode, TraceResult } from "@/lib/trace/engine";

/**
 * The money map: one picture of where the money went, left to right. The traced wallet, the
 * wallets it paid, the bridges it used, the wallets on the other chain, and where the money
 * sits now (pulsing). Every box links to the wallet on an explorer or to its own trace.
 */

const W = 196;
const H = 74;
const COL = W + 64;
const ROW = 88;
const MAX_KIDS = 6;

const EXPLORER: Record<string, string> = {
  ethereum: "https://etherscan.io",
  optimism: "https://optimistic.etherscan.io",
  base: "https://basescan.org",
  arbitrum: "https://arbiscan.io",
  polygon: "https://polygonscan.com",
  bsc: "https://bscscan.com",
  avalanche: "https://snowtrace.io",
};
const CHAIN_NAME: Record<string, string> = { solana: "Solana", ethereum: "Ethereum", optimism: "Optimism", base: "Base", arbitrum: "Arbitrum", polygon: "Polygon", bsc: "BNB Chain", avalanche: "Avalanche" };

type Tone = "root" | "bridge" | "exchange" | "mixer" | "scam" | "holding" | "moved" | "service" | "muted" | "fresh";

/** A move seen by live tracking after the trace was made: drawn on the map as it happens. */
export interface LiveMove {
  id: string;
  /** The wallet that sent it (a wallet already on the map). */
  from: string;
  chain: string;
  to: string;
  toName: string | null;
  toKind: string | null;
  amount: string;
  usd: number;
  time: number | null;
}

interface MapNode {
  id: string;
  /** The wallet or program behind the box, to hang live moves under it. */
  addr: string;
  chain: string;
  title: string;
  line: string;
  status: string;
  tone: Tone;
  href: string | null;
  here: boolean;
  usd: number;
  kids: MapNode[];
  /** Layout, filled in later. */
  x: number;
  y: number;
}

function short(a: string): string {
  return a.length > 12 ? `${a.slice(0, 6)}…${a.slice(-4)}` : a;
}

function usd(n: number): string {
  if (!n) return "";
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e3) return `$${Math.round(n / 1e3).toLocaleString("en-US")}K`;
  return `$${Math.round(n)}`;
}

function qty(n: number): string {
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (n >= 1000) return Math.round(n).toLocaleString("en-US");
  return n.toLocaleString("en-US", { maximumFractionDigits: n < 1 ? 4 : 2 });
}

function node(p: Omit<MapNode, "x" | "y" | "kids"> & { kids?: MapNode[] }): MapNode {
  return { kids: [], x: 0, y: 0, ...p };
}

const TONE_OF: Record<string, Tone> = {
  exchange: "exchange",
  deposit: "exchange",
  bridge: "bridge",
  mixer: "mixer",
  scam: "scam",
  service: "service",
  holding: "holding",
  moved: "moved",
  busy: "muted",
  not_traced: "muted",
};

const STATUS_TEXT: Record<string, string> = {
  exchange: "at an exchange",
  deposit: "deposit address of an exchange",
  bridge: "bridge",
  mixer: "mixer: money hidden here",
  scam: "phishing address",
  service: "contract or protocol",
  holding: "still here",
  moved: "sent it on",
  busy: "too busy to follow",
  not_traced: "not followed further",
};

function solanaNode(n: TraceNode, assets: Record<string, AssetInfo>, bridges: Map<string, MapNode>): MapNode | null {
  if (n.status === "bridge" && n.label) {
    // All transfers into one bridge become one box.
    const b = bridges.get(n.label.name);
    if (b) {
      b.usd += n.usd;
      return null;
    }
    const created = node({ id: `bridge:${n.label.name}`, addr: n.address, chain: "solana", title: n.label.name, line: "", status: "money left Solana", tone: "bridge", href: `https://solscan.io/account/${n.address}`, here: false, usd: n.usd });
    bridges.set(n.label.name, created);
    return created;
  }
  const amount = n.received
    .slice(0, 2)
    .map((a) => `${qty(a.amount)} ${assets[a.asset]?.symbol ?? a.asset.slice(0, 4)}`)
    .join(", ");
  const kids = [...n.children]
    .sort((a, b) => b.usd - a.usd)
    .slice(0, MAX_KIDS)
    .map((c) => solanaNode(c, assets, bridges))
    .filter((c): c is MapNode => c !== null);
  if (n.otherCount > 0) kids.push(node({ id: `more:${n.address}`, addr: "", chain: "solana", title: `+${n.otherCount} more`, line: usd(n.otherUsd), status: "smaller transfers", tone: "muted", href: null, here: false, usd: n.otherUsd }));
  return node({
    id: `sol:${n.address}:${n.depth}`,
    addr: n.address,
    chain: "solana",
    title: n.label?.name ?? short(n.address),
    line: [amount, usd(n.usd)].filter(Boolean).join(" · "),
    status: n.status === "deposit" ? STATUS_TEXT.deposit : STATUS_TEXT[n.status] ?? n.status,
    tone: TONE_OF[n.status] ?? "muted",
    href: n.label ? `https://solscan.io/account/${n.address}` : `/trace?q=${n.address}`,
    here: n.status === "holding" && n.usd >= 1_000,
    usd: n.usd,
    kids,
  });
}

function evmNode(n: EvmNode, prices: CrossChain["prices"]): MapNode {
  // Contracts, exchanges and bridges hold other people's money too: only wallets count as "money is here".
  const holds = Boolean(n.balance && n.balance.usd >= 1_000 && (n.status === "holding" || n.status === "moved" || n.status === "busy"));
  const native = n.chain === "polygon" ? "POL" : n.chain === "bsc" ? "BNB" : n.chain === "avalanche" ? "AVAX" : "ETH";
  const kids = n.children.slice(0, MAX_KIDS).map((c) => evmNode(c, prices));
  if (n.otherCount > 0) kids.push(node({ id: `more:${n.chain}:${n.address}`, addr: "", chain: n.chain, title: `+${n.otherCount} more`, line: usd(n.otherUsd), status: "smaller transfers", tone: "muted", href: null, here: false, usd: n.otherUsd }));
  const held = n.balance ? (n.balance.native >= 0.01 ? `${qty(n.balance.native)} ${native} (${usd(n.balance.usd)})` : usd(n.balance.usd)) : "";
  const status = holds ? `${n.status === "holding" ? "" : `${STATUS_TEXT[n.status] ?? n.status}, `}still holds ${held}` : STATUS_TEXT[n.status] ?? n.status;
  return node({
    id: `${n.chain}:${n.address}:${n.depth}`,
    addr: n.address,
    chain: n.chain,
    title: n.label?.name ?? n.name ?? short(n.address),
    line: [n.received.slice(0, 2).map((r) => `${qty(r.amount)} ${r.symbol}`).join(", "), usd(n.usd)].filter(Boolean).join(" · "),
    status,
    tone: holds ? "holding" : TONE_OF[n.status] ?? "muted",
    href: `${EXPLORER[n.chain] ?? EXPLORER.ethereum}/address/${n.address}`,
    here: holds,
    usd: n.usd,
    kids,
  });
}

function find(n: MapNode, addr: string): MapNode | null {
  if (n.addr && n.addr.toLowerCase() === addr) return n;
  for (const k of n.kids) {
    const f = find(k, addr);
    if (f) return f;
  }
  return null;
}

function ago(t: number | null): string {
  if (!t) return "just now";
  const s = Math.max(0, Math.round(Date.now() / 1000 - t));
  return s < 90 ? "just now" : s < 3600 ? `${Math.round(s / 60)} min ago` : `${Math.round(s / 3600)} h ago`;
}

/** Hangs live moves under the wallet that sent them, newest first, marked as new. */
function attachLive(root: MapNode, moves: LiveMove[]): void {
  for (const m of [...moves].reverse()) {
    const parent = find(root, m.from.toLowerCase());
    if (!parent) continue;
    const tone: Tone = m.toKind === "exchange" ? "exchange" : m.toKind === "bridge" ? "bridge" : m.toKind === "mixer" || m.toKind === "scam" ? "scam" : "fresh";
    const href = m.chain === "solana" ? (m.toName ? `https://solscan.io/account/${m.to}` : `/trace?q=${m.to}`) : `${EXPLORER[m.chain] ?? EXPLORER.ethereum}/address/${m.to}`;
    parent.kids.unshift(
      node({
        id: `live:${m.id}`,
        addr: m.to,
        chain: m.chain,
        title: m.toName ?? short(m.to),
        line: [m.amount, usd(m.usd)].filter(Boolean).join(" · "),
        status: `NEW · ${ago(m.time)}${m.toKind === "exchange" ? " · at an exchange" : ""}`,
        tone,
        href,
        here: tone === "fresh" && m.usd >= 1_000,
        usd: m.usd,
      }),
    );
    // The sender no longer holds what it just sent on.
    if (parent.here && parent.tone !== "root") parent.status = `sent it on ${ago(m.time)}`;
  }
}

export function buildMap(result: TraceResult, live: LiveMove[] = []): MapNode {
  const bridges = new Map<string, MapNode>();
  const root = solanaNode(result.tree, result.assets, bridges)!;
  root.tone = "root";
  root.title = result.rootLabel?.name ?? short(result.root);
  root.line = result.totals.sentUsd ? `sent out ${usd(result.totals.sentUsd)}` : "";
  root.status = result.kind === "transaction" ? "signer of the transaction" : "the wallet you traced";
  root.href = `https://solscan.io/account/${result.root}`;
  root.here = Boolean(result.balance && result.balance.usd >= 1_000);

  const cc = result.crossChain;
  if (cc) {
    // Each wallet on the other chain hangs under the bridge that sent it the most.
    for (const w of cc.wallets) {
      const share = new Map<string, number>();
      for (const h of cc.hops) if (h.address?.toLowerCase() === w.address.toLowerCase()) share.set(h.bridge, (share.get(h.bridge) ?? 0) + h.sentUsd);
      const bridgeName = [...share.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
      const parent = (bridgeName && bridges.get(bridgeName)) || [...bridges.values()][0];
      if (!parent) continue;
      const others = [...share.keys()].filter((b) => b !== bridgeName);
      const child = evmNode(w, cc.prices);
      if (others.length) child.status = `also from ${others.join(", ")} · ${child.status}`;
      parent.kids.push(child);
    }
    for (const [name, b] of bridges) {
      const hops = cc.hops.filter((h) => h.bridge === name);
      const unknown = hops.filter((h) => !h.address);
      const chains = [...new Set(hops.map((h) => h.chain).filter(Boolean))].map((c) => CHAIN_NAME[c!] ?? c);
      b.line = `${hops.length} transfer${hops.length === 1 ? "" : "s"} · ${usd(hops.reduce((s, h) => s + h.sentUsd, 0) || b.usd)}`;
      b.status = chains.length ? `to ${chains.join(", ")}` : "money left Solana";
      if (unknown.length) b.kids.push(node({ id: `unknown:${name}`, addr: "", chain: "solana", title: `${unknown.length} not matched yet`, line: usd(unknown.reduce((s, h) => s + h.sentUsd, 0)), status: "open on the bridge's site", tone: "muted", href: unknown[0].trackUrl, here: false, usd: 0 }));
    }
  }
  for (const b of bridges.values()) b.kids.sort((a, c) => c.usd - a.usd);
  // Bridges first: they carry most of the money in a hack.
  root.kids.sort((a, b) => (b.tone === "bridge" ? 1 : 0) - (a.tone === "bridge" ? 1 : 0) || b.usd - a.usd);
  attachLive(root, live);
  return root;
}

function layout(root: MapNode): { nodes: MapNode[]; edges: [MapNode, MapNode][]; cols: number; rows: number } {
  let row = 0;
  let cols = 0;
  const nodes: MapNode[] = [];
  const edges: [MapNode, MapNode][] = [];
  const place = (n: MapNode, depth: number) => {
    n.x = depth * COL;
    cols = Math.max(cols, depth + 1);
    nodes.push(n);
    if (!n.kids.length) {
      n.y = row++ * ROW;
      return;
    }
    for (const k of n.kids) {
      edges.push([n, k]);
      place(k, depth + 1);
    }
    n.y = n.kids[0].y;
  };
  place(root, 0);
  return { nodes, edges, cols, rows: row };
}

export function MoneyMap({ result, live, moves = [] }: { result: TraceResult; live: boolean; moves?: LiveMove[] }) {
  const root = buildMap(result, moves);
  if (!root.kids.length) return null;
  const { nodes, edges, cols, rows } = layout(root);
  const width = cols * COL - (COL - W) + 8;
  const height = Math.max(rows, 1) * ROW - (ROW - H) + 8;
  const maxUsd = Math.max(1, ...edges.map(([, k]) => k.usd));

  return (
    <section className="panel" aria-labelledby="map-title">
      <div className="panel-title" style={{ justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <h2 id="map-title" className="label">
          Money map
        </h2>
        <span className="muted tiny">
          Left to right, as the money moved. <span className="map-key key-here" /> money is here now
          {moves.length ? ` · ${moves.length} new move${moves.length === 1 ? "" : "s"} added live` : ""}
          {live ? (
            <>
              {" "}
              · <span className="live-dot on" aria-hidden /> watched live
            </>
          ) : null}
        </span>
      </div>
      <div className="money-map" role="img" aria-label="Diagram of where the money went">
        <svg width={width} height={height} viewBox={`-4 -4 ${width} ${height}`}>
          {edges.map(([a, b]) => {
            const x1 = a.x + W;
            const y1 = a.y + H / 2;
            const x2 = b.x;
            const y2 = b.y + H / 2;
            const mx = (x1 + x2) / 2;
            const w = b.usd > 0 ? 1.5 + 5 * Math.sqrt(b.usd / maxUsd) : 1;
            return <path key={`${a.id}>${b.id}`} className={`map-edge tone-${b.tone}`} d={`M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`} strokeWidth={w} />;
          })}
          {nodes.map((n) => {
            const box = (
              <g className={`map-node tone-${n.tone}${n.here ? " here" : ""}`} transform={`translate(${n.x},${n.y})`}>
                <title>{`${n.title} (${CHAIN_NAME[n.chain] ?? n.chain}): ${n.status}${n.line ? `, ${n.line}` : ""}`}</title>
                {n.here ? <rect className="map-pulse" x={-3} y={-3} width={W + 6} height={H + 6} rx={14} /> : null}
                <rect className="map-box" width={W} height={H} rx={12} />
                <text className="map-chain" x={12} y={17}>
                  {(CHAIN_NAME[n.chain] ?? n.chain).toUpperCase()}
                  {n.tone === "root" && live ? " · LIVE" : ""}
                </text>
                <text className="map-title" x={12} y={36}>
                  {n.title.length > 24 ? `${n.title.slice(0, 23)}…` : n.title}
                </text>
                <text className="map-line" x={12} y={53}>
                  {(n.line || n.status).slice(0, 34)}
                </text>
                {n.line ? (
                  <text className="map-status" x={12} y={67}>
                    {n.status.length > 36 ? `${n.status.slice(0, 35)}…` : n.status}
                  </text>
                ) : null}
              </g>
            );
            return n.href ? (
              <a key={n.id} href={n.href} target={n.href.startsWith("/") ? undefined : "_blank"} rel="noopener noreferrer">
                {box}
              </a>
            ) : (
              <g key={n.id}>{box}</g>
            );
          })}
        </svg>
      </div>
      <p className="muted tiny" style={{ margin: 0 }}>
        Click a box: Solana wallets open their own trace, other boxes open the explorer. Bridge payouts on other chains come from the bridge&apos;s own record (Mayan) or from a payout of that bridge to the same wallet right after the deposit.
      </p>
    </section>
  );
}
