"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { BridgeHop, CrossChain, EvmMove, EvmNode } from "@/lib/trace/crosschain";
import type { LiveMove } from "./MoneyMap";

/** What happened after the money left Solana: bridge payouts, the wallets on the other chain, their moves, live. */

const EXPLORER: Record<string, string> = {
  ethereum: "https://etherscan.io",
  optimism: "https://optimistic.etherscan.io",
  base: "https://basescan.org",
  arbitrum: "https://arbiscan.io",
  polygon: "https://polygonscan.com",
  bsc: "https://bscscan.com",
  avalanche: "https://snowtrace.io",
};
const CHAIN_NAME: Record<string, string> = { ethereum: "Ethereum", optimism: "Optimism", base: "Base", arbitrum: "Arbitrum", polygon: "Polygon", bsc: "BNB Chain", avalanche: "Avalanche" };
const NATIVE: Record<string, string> = { polygon: "POL", bsc: "BNB", avalanche: "AVAX" };
const LIVE_EVERY_MS = 20_000;
const LIVE_MAX_MS = 60 * 60 * 1000;

const addrUrl = (chain: string, a: string) => `${EXPLORER[chain] ?? EXPLORER.ethereum}/address/${a}`;
const txUrl = (chain: string, h: string) => `${EXPLORER[chain] ?? EXPLORER.ethereum}/tx/${h}`;
const short = (a: string) => (a.length > 12 ? `${a.slice(0, 6)}…${a.slice(-4)}` : a);

function usd(n: number): string {
  if (!n) return "$0";
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  if (n >= 1e4) return `$${Math.round(n / 1e3).toLocaleString("en-US")}K`;
  return `$${n.toLocaleString("en-US", { maximumFractionDigits: n < 1 ? 2 : 0 })}`;
}
function qty(n: number): string {
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)}M`;
  if (n >= 1000) return Math.round(n).toLocaleString("en-US");
  return n.toLocaleString("en-US", { maximumFractionDigits: n < 1 ? 6 : 2 });
}
function when(t: number | null): string {
  if (t === null) return "–";
  return new Date(t * 1000).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit", timeZone: "UTC" }) + " UTC";
}

function EvmAddr({ chain, address, label, name }: { chain: string; address: string; label?: { name: string; kind: string } | null; name?: string | null }) {
  return (
    <span className="trace-addr">
      {label ? <span className={`trace-tag tag-${label.kind}`}>{label.name}</span> : name ? <span className="trace-tag tag-protocol">{name}</span> : null}
      <a href={addrUrl(chain, address)} target="_blank" rel="noopener noreferrer" className="mono" title={address}>
        {short(address)} ↗
      </a>
    </span>
  );
}

const STATUS: Record<string, string> = {
  exchange: "At an exchange",
  mixer: "Sent to a mixer",
  bridge: "Bridged again",
  scam: "Phishing address",
  service: "Contract or protocol",
  holding: "Still here, not moved",
  moved: "Sent it on",
  busy: "Too busy to follow",
  not_traced: "Not followed further",
};
const STATUS_CLS: Record<string, string> = { exchange: "st-exchange", mixer: "st-exchange", bridge: "st-bridge", scam: "st-exchange", service: "st-service", holding: "st-holding", moved: "st-moved", busy: "st-busy", not_traced: "st-busy" };

function EvmTree({ node }: { node: EvmNode }) {
  return (
    <li>
      <div className="trace-node">
        <EvmAddr chain={node.chain} address={node.address} label={node.label} name={node.name} />
        <span className="nowrap">{node.received.map((r) => `${qty(r.amount)} ${r.symbol}`).join(", ")}</span>
        {node.usd ? <strong>{usd(node.usd)}</strong> : null}
        <span className={`trace-status ${STATUS_CLS[node.status] ?? "st-busy"}`}>{STATUS[node.status] ?? node.status}</span>
        {node.balance && node.balance.usd >= 1 ? (
          <span className="trace-status st-holding">
            holds {qty(node.balance.native)} {NATIVE[node.chain] ?? "ETH"}
            {node.balance.tokens.length ? ` + ${node.balance.tokens.map((t) => `${qty(t.amount)} ${t.symbol}`).join(", ")}` : ""} ({usd(node.balance.usd)})
          </span>
        ) : null}
      </div>
      {node.children.length ? (
        <ul>
          {node.children.map((c) => (
            <EvmTree key={`${c.address}:${c.depth}`} node={c} />
          ))}
          {node.otherCount ? (
            <li className="muted tiny">
              +{node.otherCount} smaller ({usd(node.otherUsd)})
            </li>
          ) : null}
        </ul>
      ) : null}
    </li>
  );
}

function EvmLive({ wallet, onMoves }: { wallet: EvmNode; onMoves?: (m: LiveMove[]) => void }) {
  const [on, setOn] = useState(true);
  const [moves, setMoves] = useState<EvmMove[]>([]);
  const [lastCheck, setLastCheck] = useState<number | null>(null);
  const after = useRef<string | null>(wallet.newestHash);
  const startedAt = useRef(0);

  const poll = useCallback(async () => {
    if (document.visibilityState !== "visible") return;
    if (Date.now() - startedAt.current > LIVE_MAX_MS) {
      setOn(false);
      return;
    }
    try {
      const qs = new URLSearchParams({ chain: wallet.chain, address: wallet.address, ...(after.current ? { after: after.current } : {}) });
      const res = await fetch(`/api/trace/live?${qs}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { moves: EvmMove[]; newest: string | null };
      setLastCheck(Date.now());
      if (data.newest) after.current = data.newest;
      if (data.moves?.length) {
        setMoves((m) => [...data.moves, ...m].slice(0, 40));
        onMoves?.(
          data.moves
            .filter((m) => m.dir === "out" && m.usd >= 1)
            .map((m) => ({
              id: `${m.hash}:${m.counterparty}:${m.symbol}`,
              from: wallet.address,
              chain: wallet.chain,
              to: m.counterparty,
              toName: m.label?.name ?? m.name,
              toKind: m.label?.kind ?? null,
              amount: `${m.amount.toLocaleString("en-US", { maximumFractionDigits: 4 })} ${m.symbol}`,
              usd: m.usd,
              time: m.time,
            })),
        );
      }
    } catch {
      // Next poll tries again.
    }
  }, [wallet.chain, wallet.address, onMoves]);

  useEffect(() => {
    if (!on) return;
    startedAt.current = Date.now();
    const id = setInterval(poll, LIVE_EVERY_MS);
    return () => clearInterval(id);
  }, [on, poll]);

  return (
    <div className="stack" style={{ gap: 6 }}>
      <div className="row" style={{ justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
        <span className="label">
          <span className={`live-dot${on ? " on" : ""}`} aria-hidden /> Live on {CHAIN_NAME[wallet.chain]}: {short(wallet.address)}
        </span>
        <button type="button" className="btn btn-sm" onClick={() => setOn((v) => !v)}>
          {on ? "Pause" : "Watch live"}
        </button>
      </div>
      <p className="muted tiny" style={{ margin: 0 }}>
        {on ? `Checking for new moves every ${LIVE_EVERY_MS / 1000} seconds.${lastCheck ? ` Last check ${new Date(lastCheck).toLocaleTimeString("en-GB")}.` : ""}` : "Paused."}{" "}
        {moves.length ? `${moves.length} new move${moves.length === 1 ? "" : "s"}.` : on ? "No new moves yet." : ""}
      </p>
      {moves.length ? <Moves chain={wallet.chain} moves={moves} fresh /> : null}
    </div>
  );
}

function Moves({ chain, moves, fresh = false }: { chain: string; moves: EvmMove[]; fresh?: boolean }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Time (UTC)</th>
            <th>What</th>
            <th>Amount</th>
            <th>Other side</th>
            <th className="r">Tx</th>
          </tr>
        </thead>
        <tbody>
          {moves.map((m, i) => (
            <tr key={`${m.hash}:${i}`} className={fresh ? "trace-new" : undefined}>
              <td className="nowrap">{when(m.time)}</td>
              <td>{m.dir === "in" ? "Received" : "Sent"}</td>
              <td className="nowrap">
                {qty(m.amount)} {m.symbol} {m.usd ? <span className="muted">({usd(m.usd)})</span> : null}
              </td>
              <td>
                <EvmAddr chain={chain} address={m.counterparty} label={m.label} name={m.name} />
              </td>
              <td className="r">
                <a href={txUrl(chain, m.hash)} target="_blank" rel="noopener noreferrer">
                  tx ↗
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function hopSummary(hops: BridgeHop[]) {
  const by = new Map<string, { bridge: string; count: number; usd: number; found: number; matched: number; unknown: BridgeHop[]; got: Map<string, number> }>();
  for (const h of hops) {
    const g = by.get(h.bridge) ?? { bridge: h.bridge, count: 0, usd: 0, found: 0, matched: 0, unknown: [] as BridgeHop[], got: new Map<string, number>() };
    g.count++;
    g.usd += h.sentUsd;
    if (h.how === "bridge_record") g.found++;
    else if (h.how === "time_match") g.matched++;
    else g.unknown.push(h);
    if (h.received) g.got.set(h.received.symbol, (g.got.get(h.received.symbol) ?? 0) + h.received.amount);
    by.set(h.bridge, g);
  }
  return [...by.values()].sort((a, b) => b.usd - a.usd);
}

export function CrossChainView({ cc, onMoves }: { cc: CrossChain; onMoves?: (m: LiveMove[]) => void }) {
  const groups = hopSummary(cc.hops);
  const watch = [...cc.wallets, ...cc.wallets.flatMap((w) => w.children)].filter((w) => w.balance && w.balance.usd >= 1_000).sort((a, b) => b.balance!.usd - a.balance!.usd)[0] ?? cc.wallets[0];
  const ignored = (n: EvmNode): number => n.ignored + n.children.reduce((s, c) => s + ignored(c), 0);
  const spam = cc.wallets.reduce((s, w) => s + ignored(w), 0);

  return (
    <section className="panel stack" aria-labelledby="cc-title" style={{ gap: 14 }}>
      <h2 id="cc-title" className="label">
        After the bridge: other chains
      </h2>
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Bridge</th>
              <th>Transfers</th>
              <th>Sent from Solana</th>
              <th>Arrived as</th>
              <th>How we know</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((g) => (
              <tr key={g.bridge}>
                <td>
                  <span className="trace-tag tag-bridge">{g.bridge}</span>
                </td>
                <td>{g.count}</td>
                <td>{usd(g.usd)}</td>
                <td className="nowrap">{[...g.got.entries()].map(([s, a]) => `${qty(a)} ${s}`).join(", ") || "–"}</td>
                <td className="tiny">
                  {g.found ? `${g.found} from the bridge's own record. ` : ""}
                  {g.matched ? `${g.matched} matched to a ${g.bridge} payout right after the deposit. ` : ""}
                  {g.unknown.length ? (
                    <>
                      {g.unknown.length} not matched yet
                      {g.unknown[0].trackUrl ? (
                        <>
                          {" "}
                          (
                          <a href={g.unknown[0].trackUrl} target="_blank" rel="noopener noreferrer">
                            check on the bridge ↗
                          </a>
                          )
                        </>
                      ) : null}
                      .
                    </>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {cc.wallets.length ? (
        <>
          <div>
            <h3 className="label" style={{ marginBottom: 6 }}>
              Wallets that got the money, and where it went next
            </h3>
            <ul className="trace-tree">
              {cc.wallets.map((w) => (
                <EvmTree key={`${w.chain}:${w.address}`} node={w} />
              ))}
            </ul>
          </div>
          {spam ? (
            <p className="notice tiny" style={{ margin: 0 }}>
              Left out: {spam} zero-value or fake-token transfers to these wallets. Scammers send them from addresses that look like the real ones (&ldquo;address poisoning&rdquo;), so anyone copying an address from the history sends money to the scammer. Always compare the whole address.
            </p>
          ) : null}
          {watch ? <EvmLive key={watch.address} wallet={watch} onMoves={onMoves} /> : null}
          {cc.wallets.map((w) =>
            w.moves.length ? (
              <details key={`moves:${w.address}`}>
                <summary className="label">
                  Every move of {short(w.address)} on {CHAIN_NAME[w.chain]} ({w.moves.length}
                  {w.hasMore ? "+, newest first" : ""})
                </summary>
                <Moves chain={w.chain} moves={w.moves} />
              </details>
            ) : null,
          )}
        </>
      ) : (
        <p className="muted tiny" style={{ margin: 0 }}>
          The wallets on the other side are not known yet. {cc.relayKey ? "" : "Relay shows where a transfer landed only with an API key, which this site does not use yet. "}Use the bridge links above to look them up.
        </p>
      )}
      {cc.partial ? <p className="muted tiny" style={{ margin: 0 }}>Part of this was cut short by the time limit. Continue tracing to go further.</p> : null}
      <p className="muted tiny" style={{ margin: 0 }}>Data from Mayan&apos;s public explorer and Blockscout. Ethereum and Optimism are followed; on other chains Gumshoe shows where the money landed and links to the explorer.</p>
    </section>
  );
}
