"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Project } from "@/lib/watch/projects";
import type { Watched, WatchEvent } from "@/lib/watch/store";

type Data = { projects: Project[]; updatedAt: string | null; watched: Watched[]; events: WatchEvent[]; lastRun: number | null; telegram: boolean };

const POLL_MS = 20_000;

const usd = (n: number) =>
  n >= 1e9 ? `$${(n / 1e9).toFixed(2)}B` : n >= 1e6 ? `$${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `$${(n / 1e3).toFixed(0)}K` : `$${Math.round(n)}`;
const short = (a: string) => `${a.slice(0, 4)}…${a.slice(-4)}`;
const pct = (n: number | null) => (n === null ? "–" : `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n).toFixed(1)}%`);
const tone = (n: number | null, bad: number) => (n === null ? "" : n <= bad ? "neg strong" : n < 0 ? "neg" : n > 0 ? "pos" : "");

function ago(ms: number | null): string {
  if (!ms) return "not yet";
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000));
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.round(s / 60)} min ago`;
  if (s < 86_400) return `${Math.round(s / 3600)} h ago`;
  return `${Math.round(s / 86_400)} d ago`;
}

const when = (t: number) => new Date(t * 1000).toISOString().slice(5, 16).replace("T", " ") + " UTC";

function levelClass(level: string): string {
  if (level === "Very suspicious" || level === "TVL drop") return "lvl lvl-high";
  if (level === "Suspicious") return "lvl lvl-mid";
  return "lvl";
}

/** Who to follow: a project from the list (with or without a known program) or an address. */
type Target = { key: string; name: string; hasProgram: boolean };

function AlertForm({ target, telegram, onClose }: { target: Target; telegram: boolean; onClose: () => void }) {
  const [level, setLevel] = useState(target.hasProgram ? "Suspicious" : "");
  const [minUsd, setMinUsd] = useState(target.hasProgram ? 1_000_000 : 0);
  const [daily, setDaily] = useState(false);
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/watch/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ project: target.key, projectName: target.name, level: level || null, minUsd, daily }),
      });
      const body = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !body.url) throw new Error(body.error ?? "Could not create the link.");
      setLink(body.url);
      window.open(body.url, "_blank", "noopener,noreferrer");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="panel stack watch-alert" onSubmit={submit} style={{ gap: 10 }}>
      <div className="actions" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
        <strong>Alerts for {target.name}</strong>
        <button type="button" className="btn btn-sm" onClick={onClose}>
          Close
        </button>
      </div>
      {!telegram ? (
        <p className="notice" style={{ margin: 0 }}>
          Telegram alerts switch on soon. Meanwhile every finding shows up live on this page.
        </p>
      ) : null}
      {target.hasProgram ? (
        <>
          <label className="stack" style={{ gap: 4 }}>
            <span className="tiny muted">Tell me about suspicious wallets from this level up</span>
            <select value={level} onChange={(e) => setLevel(e.target.value)} className="input-sm">
              <option value="Very suspicious">Very suspicious only</option>
              <option value="Suspicious">Suspicious and up</option>
              <option value="Worth a look">Everything worth a look</option>
              <option value="">Off</option>
            </select>
          </label>
          <label className="stack" style={{ gap: 4 }}>
            <span className="tiny muted">And any single transaction that moves at least</span>
            <select value={minUsd} onChange={(e) => setMinUsd(Number(e.target.value))} className="input-sm">
              <option value={100_000}>$100,000</option>
              <option value={1_000_000}>$1,000,000</option>
              <option value={10_000_000}>$10,000,000</option>
              <option value={0}>Off</option>
            </select>
          </label>
          <label className="actions tiny" style={{ alignItems: "center", gap: 6 }}>
            <input type="checkbox" checked={daily} onChange={(e) => setDaily(e.target.checked)} /> A daily report at 08:00 UTC
          </label>
        </>
      ) : (
        <p className="muted tiny" style={{ margin: 0 }}>
          Gumshoe does not know this project&apos;s program yet, so it watches its TVL: you get an alert when it falls sharply. Add its program or vault address
          below to watch its transactions too.
        </p>
      )}
      <p className="muted tiny" style={{ margin: 0 }}>Sharp TVL drops are always included. Gumshoe stores only the Telegram chat that presses Start.</p>
      <div className="actions">
        <button type="submit" className="btn btn-primary btn-sm" disabled={busy || !telegram}>
          {busy ? "Making the link…" : "Get alerts on Telegram"}
        </button>
        {link ? (
          <a className="btn btn-sm" href={link} target="_blank" rel="noopener noreferrer">
            Open Telegram and press Start ↗
          </a>
        ) : null}
      </div>
      {error ? (
        <p className="notice warn" role="alert" style={{ margin: 0 }}>
          {error}
        </p>
      ) : null}
    </form>
  );
}

function Finding({ e }: { e: WatchEvent }) {
  const project = e.project.startsWith("llama:") ? null : e.project;
  return (
    <li className="watch-event">
      <div className="actions" style={{ alignItems: "center", gap: 8 }}>
        <span className={levelClass(e.level)}>{e.level}</span>
        <strong>{e.projectName}</strong>
        <span className="muted tiny">{when(e.time)}</span>
      </div>
      <div className="scan-reasons">
        {e.reasons.map((r) => (
          <span key={r} className="scan-reason">
            {r}
          </span>
        ))}
        {e.kind === "big_move" ? <span className="scan-reason">moved {usd(e.movedUsd)}</span> : null}
      </div>
      <div className="actions tiny">
        {e.signer ? (
          <Link href={`/trace?q=${e.signer}&mode=wallet`} prefetch={false}>
            Follow wallet {short(e.signer)} →
          </Link>
        ) : null}
        {e.signature ? (
          <Link href={`/trace?q=${e.signature}`} prefetch={false}>
            What the transaction did
          </Link>
        ) : null}
        {project ? (
          <Link href={`/trace?q=${project}&mode=scan`} prefetch={false}>
            Scan the project
          </Link>
        ) : null}
      </div>
    </li>
  );
}

export function WatchView() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [onlyWatched, setOnlyWatched] = useState(false);
  const [showAll, setShowAll] = useState(false);
  // Bots use flash loans all day: by default the feed shows what scored higher.
  const [everything, setEverything] = useState(false);
  const [alertFor, setAlertFor] = useState<Target | null>(null);
  const [addr, setAddr] = useState("");
  const [addName, setAddName] = useState("");
  const [addMsg, setAddMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [, tick] = useState(0);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/watch", { cache: "no-store" });
      if (!res.ok) throw new Error(res.status === 429 ? "Too many requests, slowing down." : "Could not load the list.");
      setData((await res.json()) as Data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load the list.");
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const id = setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, POLL_MS);
    const clock = setInterval(() => tick((n) => n + 1), 5_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
      clearInterval(clock);
    };
  }, [load]);

  const watchedBy = useMemo(() => new Map((data?.watched ?? []).map((w) => [w.address, w])), [data]);
  const listed = useMemo(() => new Set((data?.projects ?? []).flatMap((p) => p.programs)), [data]);
  const extra = (data?.watched ?? []).filter((w) => !listed.has(w.address));

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.projects ?? []).filter((p) => (!q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)) && (!onlyWatched || p.programs.some((a) => watchedBy.has(a))));
  }, [data, query, onlyWatched, watchedBy]);
  const shown = showAll || query ? rows : rows.slice(0, 40);
  const events = (data?.events ?? []).filter((e) => everything || e.level !== "Worth a look");
  const hidden = (data?.events.length ?? 0) - events.length;

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setAddMsg(null);
    const res = await fetch("/api/watch", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ address: addr.trim(), name: addName }) });
    const body = (await res.json().catch(() => ({}))) as { error?: string; already?: boolean; name?: string };
    if (!res.ok) setAddMsg({ ok: false, text: body.error ?? "Could not add it." });
    else {
      setAddMsg({ ok: true, text: body.already ? "Gumshoe already watches it." : `Added. Gumshoe checks ${body.name ?? "it"} within a few minutes.` });
      setAddr("");
      setAddName("");
      void load();
    }
  }

  const status = (programs: string[]) => {
    const w = programs.map((a) => watchedBy.get(a)).find(Boolean);
    if (!w) return <span className="muted tiny">TVL only</span>;
    return (
      <span className="tiny">
        <span className="live-dot on" aria-hidden /> checked {ago(w.lastRun)}
        {w.events24h ? <span className="lvl lvl-mid" style={{ marginLeft: 6 }}>{w.events24h} today</span> : null}
      </span>
    );
  };

  return (
    <div className="stack">
      {error ? (
        <p className="notice warn" role="alert">
          {error}
        </p>
      ) : null}

      <section className="stack" aria-labelledby="findings-title" style={{ gap: 10 }}>
        <div className="actions" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
          <h2 id="findings-title" className="label">
            <span className="live-dot on" aria-hidden /> Live findings
          </h2>
          <span className="actions muted tiny" style={{ alignItems: "center" }}>
            {data ? `${data.watched.length} projects watched · last check ${ago(data.lastRun)} · refreshes every 20 s` : "Loading…"}
            <label className="actions" style={{ alignItems: "center", gap: 4 }}>
              <input type="checkbox" checked={everything} onChange={(e) => setEverything(e.target.checked)} /> show everything
            </label>
          </span>
        </div>
        {data && !events.length ? (
          <p className="panel muted" style={{ margin: 0 }}>
            {hidden ? `${hidden} smaller signal${hidden === 1 ? "" : "s"} (worth a look) hidden: tick "show everything" to see them. ` : ""}Nothing suspicious found yet. Gumshoe reads every watched project&apos;s new transactions and the TVL of {data.projects.length} Solana projects; findings show up
            here the moment they are found.
          </p>
        ) : null}
        {events.length ? (
          <ul className="watch-feed">
            {events.slice(0, 30).map((e) => (
              <Finding key={e.id} e={e} />
            ))}
          </ul>
        ) : null}
      </section>

      {alertFor ? <AlertForm key={alertFor.key} target={alertFor} telegram={Boolean(data?.telegram)} onClose={() => setAlertFor(null)} /> : null}

      <section className="stack" aria-labelledby="projects-title" style={{ gap: 10 }}>
        <div className="actions" style={{ justifyContent: "space-between", alignItems: "center" }}>
          <h2 id="projects-title" className="label">
            Solana projects {data ? `(${rows.length})` : ""}
          </h2>
          <div className="actions" style={{ alignItems: "center" }}>
            <input className="input-sm" placeholder="Search a project" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search a project" />
            <label className="actions tiny muted" style={{ alignItems: "center", gap: 4 }}>
              <input type="checkbox" checked={onlyWatched} onChange={(e) => setOnlyWatched(e.target.checked)} /> watched only
            </label>
          </div>
        </div>
        <div className="table-wrap">
          <table className="table watch-table">
            <thead>
              <tr>
                <th>Project</th>
                <th className="num">TVL on Solana</th>
                <th className="num hide-sm">1 h</th>
                <th className="num">24 h</th>
                <th className="hide-sm">Gumshoe</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {shown.map((p) => {
                const key = p.programs[0] ?? `llama:${p.slug}`;
                return (
                  <tr key={p.slug}>
                    <td>
                      <div className="actions" style={{ alignItems: "center", gap: 8, flexWrap: "nowrap" }}>
                        {p.logo ? <img src={p.logo} alt="" width={22} height={22} className="watch-logo" loading="lazy" /> : null}
                        <div>
                          <div>{p.url ? <a href={p.url} target="_blank" rel="noopener noreferrer">{p.name}</a> : p.name}</div>
                          <div className="muted tiny">{p.category}</div>
                        </div>
                      </div>
                    </td>
                    <td className="num">{usd(p.tvl)}</td>
                    <td className={`num hide-sm ${tone(p.change1h, -20)}`}>{pct(p.change1h)}</td>
                    <td className={`num ${tone(p.change1d, -40)}`}>{pct(p.change1d)}</td>
                    <td className="hide-sm">{status(p.programs)}</td>
                    <td>
                      <div className="actions" style={{ flexWrap: "nowrap", gap: 6 }}>
                        {p.programs[0] ? (
                          <Link className="btn btn-sm" href={`/trace?q=${p.programs[0]}&mode=scan`} prefetch={false}>
                            Scan
                          </Link>
                        ) : null}
                        <button type="button" className="btn btn-sm" onClick={() => setAlertFor({ key, name: p.name, hasProgram: Boolean(p.programs[0]) })}>
                          Alerts
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!showAll && !query && rows.length > shown.length ? (
          <button type="button" className="btn btn-sm" onClick={() => setShowAll(true)} style={{ alignSelf: "flex-start" }}>
            Show all {rows.length} projects
          </button>
        ) : null}
        <p className="muted tiny" style={{ margin: 0 }}>
          TVL from DefiLlama{data?.updatedAt ? `, updated ${ago(Date.parse(data.updatedAt))}` : ""}. A sharp drop (20% in an hour, 40% in a day) is reported as a finding.
        </p>
      </section>

      {extra.length ? (
        <section className="stack" aria-labelledby="added-title" style={{ gap: 10 }}>
          <h2 id="added-title" className="label">
            Also watched (added by visitors)
          </h2>
          <div className="table-wrap">
            <table className="table watch-table">
              <tbody>
                {extra.map((w) => (
                  <tr key={w.address}>
                    <td>
                      <div>{w.name}</div>
                      <div className="muted tiny mono">{short(w.address)} · {w.kind}</div>
                    </td>
                    <td>{status([w.address])}</td>
                    <td>
                      <div className="actions" style={{ flexWrap: "nowrap", gap: 6 }}>
                        <Link className="btn btn-sm" href={`/trace?q=${w.address}&mode=scan`} prefetch={false}>
                          Scan
                        </Link>
                        <button type="button" className="btn btn-sm" onClick={() => setAlertFor({ key: w.address, name: w.name, hasProgram: true })}>
                          Alerts
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <form className="panel stack" onSubmit={add} style={{ gap: 8 }}>
        <strong>Watch any project</strong>
        <p className="muted tiny" style={{ margin: 0 }}>
          Paste its program, token or vault address. A vault or treasury is the best choice for a busy project: every transaction there moves its money.
        </p>
        <div className="actions">
          <input className="input-sm mono" style={{ flex: "2 1 280px" }} placeholder="Solana address" value={addr} onChange={(e) => setAddr(e.target.value)} required maxLength={44} aria-label="Solana address" />
          <input className="input-sm" style={{ flex: "1 1 140px" }} placeholder="Name (optional)" value={addName} onChange={(e) => setAddName(e.target.value)} maxLength={40} aria-label="Project name" />
          <button type="submit" className="btn btn-primary btn-sm">
            Watch it
          </button>
        </div>
        {addMsg ? (
          <p className={addMsg.ok ? "notice" : "notice warn"} role="status" style={{ margin: 0 }}>
            {addMsg.text}
          </p>
        ) : null}
      </form>
    </div>
  );
}
