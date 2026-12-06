import assert from "node:assert/strict";
import { test } from "node:test";
import { classifyNft, summarizeNfts, type DasAsset } from "./nfts";

const nft = (id: string, name: string, opts: Partial<DasAsset> & { col?: string; verified?: boolean; desc?: string } = {}): DasAsset => ({
  id,
  interface: "V1_NFT",
  content: { metadata: { name, description: opts.desc }, links: { image: "https://example.org/a.png" } },
  grouping: opts.col ? [{ group_key: "collection", group_value: opts.col, verified: opts.verified, collection_metadata: { name: "Mad Lads" } }] : [],
  compression: opts.compression ?? { compressed: false },
});

test("verified collection NFT is not suspicious", () => {
  const r = classifyNft(nft("a", "Mad Lad #8420", { col: "J1S9", verified: true }));
  assert.equal(r.verified, true);
  assert.equal(r.suspicious, false);
});

test("bait airdrops are flagged", () => {
  for (const name of ["Claim 5000 USDC", "Visit jup-rewards.xyz", "🎁 Airdrop voucher", "$2,500 reward"]) {
    assert.equal(classifyNft(nft("x", name)).suspicious, true, name);
  }
  assert.equal(classifyNft(nft("y", "Nice art", { desc: "Go to https://evil.example to claim" })).suspicious, true);
  // the same words inside a verified collection are trusted
  assert.equal(classifyNft(nft("z", "Reward pass", { col: "C", verified: true })).suspicious, false);
});

test("compressed NFT without collection is flagged, plain unverified art is not", () => {
  assert.equal(classifyNft(nft("c", "Cool cat", { compression: { compressed: true } })).suspicious, true);
  assert.equal(classifyNft(nft("d", "Cool cat")).suspicious, false);
});

test("summary skips fungible and burnt assets and groups by collection", () => {
  const s = summarizeNfts([
    nft("1", "Mad Lad #1", { col: "J1S9", verified: true }),
    nft("2", "Mad Lad #2", { col: "J1S9", verified: true }),
    nft("3", "Claim now at drop.io"),
    { id: "4", interface: "FungibleToken" },
    { ...nft("5", "Gone"), burnt: true },
  ]);
  assert.equal(s.total, 3);
  assert.equal(s.suspicious, 1);
  assert.equal(s.verifiedCollections, 1);
  assert.equal(s.collections[0].count, 2);
  assert.equal(classifyNft({ id: "u", content: { links: { image: "javascript:alert(1)" } } }).image, null);
});
