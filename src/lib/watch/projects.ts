import "server-only";
import { kv } from "@/lib/kv";

/**
 * The live list of Solana projects. Names, categories and TVL come from DefiLlama's public
 * API (no key), refreshed every few minutes. A sharp TVL drop is one of the earliest public
 * signs of an exploit, so the list also carries the 1-hour and 1-day change.
 *
 * DefiLlama does not give program addresses. PROGRAMS below maps a project to the programs
 * Gumshoe can watch on chain; each one was checked to be an executable program on mainnet.
 * Projects without one can still be watched by pasting their program or vault address.
 */

export interface Project {
  slug: string;
  name: string;
  category: string;
  /** Value locked on Solana, in USD. */
  tvl: number;
  /** Change of the protocol's TVL, in percent (all chains; most of these are Solana only). */
  change1h: number | null;
  change1d: number | null;
  url: string | null;
  twitter: string | null;
  logo: string | null;
  /** Programs Gumshoe can watch for this project, if known. */
  programs: string[];
}

export const PROGRAMS: Record<string, string[]> = {
  "kamino-lend": ["KLend2g3cP87fffoy8q1mQqGKjrxjC8boSyAYavgmjD"],
  "raydium-amm": ["675kPX9MHTjS2zt1qfr1NYHuzeLXfQM9H24wFSUt1Mp8", "CAMMCzo5YL8w4VFF8KVHrK22GGUsp5VTaW7grrKgrWqK", "CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C"],
  "jupiter-perpetual-exchange": ["PERPHjGBqRHArX4DySjwM6UJHiR3sWAatqfdBS2qQJu"],
  pumpswap: ["pAMMBay6oceH9fJKBRHGP5D4bD4sWpmSwMn52FMfXEA"],
  "orca-dex": ["whirLbMiicVdio4qvUfM5KAg6Ct8VwpYzGff3uctyCc"],
  "marinade-liquid-staking": ["MarBmsSgKXdrN1egZf5sqe1TMai9K1rChYNDJgjq7aD"],
  "meteora-dlmm": ["LBUZKhRxPF3XUpBCjp4YzTKgLccjZhTSDM9YuVaPwxo"],
  "meteora-damm-v1": ["Eo7WjKq67rjJQSZxS6z3YkapzY3eMj6Xy8X5EQVn5UaB"],
  "meteora-damm-v2": ["cpamdpZCGKUy5JxQXB4dcpGPiikHawvSWAd6mEn1sGG"],
  save: ["So1endDq2YkqhipRh3WViPa8hdiSpxWy6z3Z6tMCpAo"],
  "marginfi-lending": ["MFv2hWf31Z9kbCa1snEPYctwafyhdvnV7FZnsebVacA"],
  "drift-trade": ["dRiftyHA39MWEi3m9aunc5MzRF1JYuBsbn6VPcn33UH"],
  "hylo-protocol": ["HYEXCHtHkBagdStcJCp3xbbb9B7sdMdWXFNj6mdsG4hn"],
  openbook: ["opnb2LAfJYbRMAHHvqjCwQxanZn7ReEHp1k81EohpZb"],
  flashtrade: ["FLASH6Lo6h3iasJKWDs2F8TkW2UKf3s15C8PMGuVfgBn"],
};

/** Name of a project by one of its programs, for alerts and the watch list. */
export function projectOfProgram(address: string): { slug: string } | null {
  for (const [slug, list] of Object.entries(PROGRAMS)) if (list.includes(address)) return { slug };
  return null;
}

const KEY = "watch:projects:v1";
const MIN_TVL = 100_000;

type Llama = {
  slug: string;
  name: string;
  category?: string;
  chains?: string[];
  chainTvls?: Record<string, number>;
  change_1h?: number | null;
  change_1d?: number | null;
  url?: string | null;
  twitter?: string | null;
  logo?: string | null;
};

const num = (n: unknown) => (typeof n === "number" && Number.isFinite(n) ? n : null);

async function load(): Promise<Project[] | null> {
  try {
    // About 10 MB: too big for the fetch cache, read fresh and keep only Solana.
    const res = await fetch("https://api.llama.fi/protocols", { cache: "no-store", signal: AbortSignal.timeout(20_000) });
    if (!res.ok) return null;
    const all = (await res.json()) as Llama[];
    return all
      .filter((p) => p.chains?.includes("Solana") && p.category !== "CEX" && (p.chainTvls?.Solana ?? 0) >= MIN_TVL)
      .map((p) => ({
        slug: p.slug,
        name: p.name,
        category: p.category ?? "Other",
        tvl: p.chainTvls?.Solana ?? 0,
        change1h: num(p.change_1h),
        change1d: num(p.change_1d),
        url: p.url?.startsWith("https://") ? p.url : null,
        twitter: p.twitter && /^[A-Za-z0-9_]{1,15}$/.test(p.twitter) ? p.twitter : null,
        logo: p.logo?.startsWith("https://icons.llamao.fi/") ? p.logo : null,
        programs: PROGRAMS[p.slug] ?? [],
      }))
      .sort((a, b) => b.tvl - a.tvl);
  } catch (err) {
    console.error("[watch] project list failed", err instanceof Error ? err.message : err);
    return null;
  }
}

/** The list, from KV when it is fresh (5 minutes), otherwise from DefiLlama. */
export async function listProjects(opts: { fresh?: boolean } = {}): Promise<{ projects: Project[]; updatedAt: string | null }> {
  if (!opts.fresh) {
    const raw = await kv.get(KEY).catch(() => null);
    if (raw) return JSON.parse(raw) as { projects: Project[]; updatedAt: string };
  }
  const projects = await load();
  if (!projects) {
    const stale = await kv.get(`${KEY}:last`).catch(() => null);
    return stale ? (JSON.parse(stale) as { projects: Project[]; updatedAt: string }) : { projects: [], updatedAt: null };
  }
  const value = { projects, updatedAt: new Date().toISOString() };
  const json = JSON.stringify(value);
  await kv.set(KEY, json, 300).catch(() => undefined);
  await kv.set(`${KEY}:last`, json, 7 * 86_400).catch(() => undefined);
  return value;
}

/** Projects whose TVL fell sharply from at least $1M: 20% in an hour, or 40% in a day. */
export function tvlDrops(projects: Project[]): (Project & { drop: string })[] {
  const before = (tvl: number, change: number) => tvl / (1 + change / 100);
  const out: (Project & { drop: string })[] = [];
  for (const p of projects) {
    const h = p.change1h ?? 0;
    const d = p.change1d ?? 0;
    if (h <= -20 && h > -100 && before(p.tvl, h) >= 1_000_000) out.push({ ...p, drop: `TVL fell ${Math.abs(h).toFixed(0)}% in one hour` });
    else if (d <= -40 && d > -100 && before(p.tvl, d) >= 1_000_000) out.push({ ...p, drop: `TVL fell ${Math.abs(d).toFixed(0)}% in one day` });
  }
  return out;
}
