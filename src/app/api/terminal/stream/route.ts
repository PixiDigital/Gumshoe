import type { TrendingDuration } from "@/lib/coingecko/onchain";
import { getExploreRows, type ExploreTab } from "@/lib/explore";
import { isCrawler } from "@/lib/crawler";
import { allowShared, clientKey } from "@/lib/rate-limit";
import { isSolanaAddress } from "@/lib/solana/address";
import { findVaults, vaultBalances, watchPools, type PoolHint, type VaultInfo } from "@/lib/solana/pool-stream";
import { DURATIONS, listPairs, MAX_PAGE, searchPairs, TERMINAL_TABS, type PairRow, type TerminalTab } from "@/lib/terminal";

export const dynamic = "force-dynamic";
/** One stream lasts at most this long; the browser reconnects on its own (EventSource). */
export const maxDuration = 300;
const STREAM_MS = 280_000;

type Target = { pool: string; hint: PoolHint | null };

/**
 * Server-Sent Events with every swap, about half a second after it happens:
 *   GET /api/terminal/stream?pool=<address>                 one pool (charts)
 *   GET /api/terminal/stream?tab=<tab>&d=<d>&page=<n>|&q=   the pairs of one Terminal list
 *   GET /api/terminal/stream?explore=traded|top             the tokens of an Explore list
 * Events: "ready", "watching" ({pool}), "tick" ({pool, t, p, v, k}), "unavailable".
 * The RPC key stays on the server; the browser only sees prices.
 */
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const headers = { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store, no-transform", Connection: "keep-alive" };
  // Nothing to stream: tell the browser once, so it stays on the regular updates and does not retry.
  const unavailable = () => new Response(`retry: 600000\nevent: unavailable\ndata: {}\n\n`, { headers });
  // Crawlers read the page itself; a stream would only stay open with nobody watching.
  if (isCrawler(req.headers.get("user-agent"))) return unavailable();
  if (!(await allowShared(`stream:${clientKey(req)}`, 20))) return Response.json({ error: "Too many requests." }, { status: 429 });

  let targets: Target[];
  const pool = sp.get("pool");
  if (pool !== null) {
    if (!isSolanaAddress(pool)) return Response.json({ error: "Invalid pool address." }, { status: 400 });
    // A single chart: find the vaults first, so a pool without them falls back right away.
    const vaults = await findVaults(pool);
    if (!vaults) return unavailable();
    targets = [{ pool, hint: null }];
  } else if (sp.get("explore") === "traded" || sp.get("explore") === "top") {
    // Explore: the pool behind each token's price.
    const rows = await getExploreRows(sp.get("explore") as ExploreTab).catch(() => null);
    targets = (rows ?? []).flatMap((r) => (r.live ? [{ pool: r.live.pool, hint: r.live }] : []));
    if (!targets.length) return unavailable();
  } else {
    const rows = await listRows(sp).catch(() => null);
    // Rows without token details are skipped rather than costing extra CoinGecko calls.
    targets = (rows ?? []).flatMap((r) => {
      const hint = hintFor(r);
      return hint ? [{ pool: r.pool, hint }] : [];
    });
    if (!targets.length) return unavailable();
  }

  const encoder = new TextEncoder();
  let stop = () => {};
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let open = true;
      const send = (chunk: string) => {
        if (!open) return;
        try {
          controller.enqueue(encoder.encode(chunk));
        } catch {
          close();
        }
      };
      const close = () => {
        if (!open) return;
        open = false;
        clearInterval(ping);
        clearTimeout(limit);
        watcher.stop();
        try {
          controller.close();
        } catch {
          /* already closed */
        }
      };
      const watcher = watchPools((p, t) => send(`event: tick\ndata: ${JSON.stringify({ pool: p, ...t })}\n\n`), close);
      // Keeps proxies from closing a quiet stream.
      const ping = setInterval(() => send(`: ping\n\n`), 15_000);
      const limit = setTimeout(close, STREAM_MS);
      req.signal.addEventListener("abort", close);
      send(`retry: 2000\nevent: ready\ndata: {}\n\n`);
      stop = close;

      // Pools join the stream one by one, as soon as their vaults are known (stored ones at once).
      void (async () => {
        for (const t of targets) {
          if (!open) return;
          const vaults: VaultInfo | null = await findVaults(t.pool, t.hint);
          if (!vaults || !open) continue;
          const [initial] = await vaultBalances([vaults]);
          watcher.add({ pool: t.pool, vaults, initial });
          send(`event: watching\ndata: ${JSON.stringify({ pool: t.pool })}\n\n`);
        }
      })();
    },
    cancel() {
      stop();
    },
  });
  return new Response(stream, { headers });
}

/** The same rows the Terminal page shows (cached CoinGecko lists, so no extra API calls). */
function listRows(sp: URLSearchParams): Promise<PairRow[] | null> {
  const q = (sp.get("q") ?? "").trim().slice(0, 64);
  if (q) return searchPairs(q);
  const tab = TERMINAL_TABS.some((t) => t.id === sp.get("tab")) ? (sp.get("tab") as TerminalTab) : "trending";
  const d = DURATIONS.includes(sp.get("d") as TrendingDuration) ? (sp.get("d") as TrendingDuration) : "1h";
  const page = Math.min(Math.max(1, Number.parseInt(sp.get("page") ?? "1", 10) || 1), MAX_PAGE);
  return listPairs(tab, page, d);
}

function hintFor(r: PairRow): PoolHint | null {
  if (!r.base?.address || !r.quote?.address || !r.priceUsd || !r.quotePriceUsd) return null;
  return { baseMint: r.base.address, quoteMint: r.quote.address, quoteUsd: r.quotePriceUsd, refUsd: r.priceUsd };
}
