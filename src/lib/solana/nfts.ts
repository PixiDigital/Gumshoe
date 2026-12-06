/** NFT classification from DAS (Digital Asset Standard) data. Pure, no network. */

export type DasAsset = {
  id: string;
  interface?: string;
  burnt?: boolean;
  content?: {
    metadata?: { name?: string; symbol?: string; description?: string };
    links?: { image?: string; external_url?: string };
  };
  grouping?: { group_key?: string; group_value?: string; verified?: boolean; collection_metadata?: { name?: string; symbol?: string } }[];
  compression?: { compressed?: boolean };
};

export type NftItem = {
  id: string;
  name: string;
  image: string | null;
  collection: string | null;
  collectionName: string | null;
  verified: boolean;
  compressed: boolean;
  suspicious: boolean;
  reason: string | null;
};

export type NftCollection = { key: string; name: string; count: number; verified: boolean; suspicious: number; image: string | null };

export type NftSummary = {
  total: number;
  compressed: number;
  verifiedCollections: number;
  suspicious: number;
  collections: NftCollection[];
  items: NftItem[];
};

const FUNGIBLE = new Set(["FungibleToken", "FungibleAsset"]);

// Typical wording of phishing NFTs dropped into wallets ("Claim your $5000 reward at xyz.com").
const BAIT = /\b(claim|reward|airdrop|voucher|bonus|redeem|eligible|giveaway|free\s*mint|gift|visit|congratulations|winner)\b|https?:\/\/|www\.|\b[a-z0-9-]+\.(com|io|xyz|app|net|org|site|online|top|fun|live|claims?|gift|pro|vip)\b|\$\s?\d[\d,.]*|✅|🎁/i;

export function classifyNft(a: DasAsset): NftItem {
  const meta = a.content?.metadata ?? {};
  const name = (meta.name ?? "").trim() || "Unnamed NFT";
  const col = a.grouping?.find((g) => g.group_key === "collection");
  const verified = col?.verified === true && Boolean(col.group_value);
  const text = `${name} ${meta.symbol ?? ""} ${meta.description ?? ""}`;
  const compressed = Boolean(a.compression?.compressed);

  let reason: string | null = null;
  if (!verified && BAIT.test(text)) reason = "Name or description pushes you to claim a reward or visit a site. A common scam airdrop.";
  else if (!verified && compressed && !col?.group_value) reason = "Compressed NFT with no collection, sent to many wallets at once. Often spam.";

  const image = a.content?.links?.image;
  return {
    id: a.id,
    name: name.slice(0, 80),
    image: image && /^https:\/\//.test(image) ? image : null,
    collection: col?.group_value ?? null,
    collectionName: col?.collection_metadata?.name?.trim() || null,
    verified,
    compressed,
    suspicious: reason !== null,
    reason,
  };
}

export function summarizeNfts(assets: DasAsset[]): NftSummary {
  const items = assets.filter((a) => !a.burnt && !FUNGIBLE.has(a.interface ?? "")).map(classifyNft);
  const groups = new Map<string, NftCollection>();
  for (const it of items) {
    const key = it.collection ?? `single:${it.id}`;
    const g = groups.get(key) ?? { key, name: it.collectionName ?? (it.collection ? "Unnamed collection" : it.name), count: 0, verified: it.verified, suspicious: 0, image: null };
    g.count++;
    if (it.suspicious) g.suspicious++;
    if (!g.image && !it.suspicious) g.image = it.image;
    groups.set(key, g);
  }
  const collections = [...groups.values()].sort((a, b) => Number(b.verified) - Number(a.verified) || b.count - a.count);
  return {
    total: items.length,
    compressed: items.filter((i) => i.compressed).length,
    verifiedCollections: collections.filter((c) => c.verified).length,
    suspicious: items.filter((i) => i.suspicious).length,
    collections,
    items,
  };
}
