import assert from "node:assert/strict";
import { test } from "node:test";
import { looksLikeNft, parseTokenAccounts, rawToAmount, type ParsedTokenAccount } from "./holdings";

const acc = (mint: string, amount: string, decimals: number): ParsedTokenAccount => ({
  pubkey: "x",
  account: { data: { program: "spl-token", parsed: { type: "account", info: { mint, owner: "o", tokenAmount: { amount, decimals } } } } },
});

test("rawToAmount handles decimals and big numbers", () => {
  assert.equal(rawToAmount("1500000", 6), 1.5);
  assert.equal(rawToAmount("1", 9), 0.000000001);
  assert.equal(rawToAmount("42", 0), 42);
  assert.equal(rawToAmount("123456789012345678901234", 5), 1234567890123456789);
  assert.equal(rawToAmount("abc", 2), 0);
});

test("parseTokenAccounts merges by mint, drops empty and malformed accounts", () => {
  const rows = parseTokenAccounts(
    [
      acc("MintA", "1000000", 6),
      acc("MintA", "500000", 6),
      acc("MintB", "0", 9),
      acc("MintC", "1", 0),
      { pubkey: "bad", account: { data: { parsed: { info: { mint: "MintD" } } } } },
      acc("MintE", "-5", 2),
    ],
    "token",
  );
  assert.deepEqual(
    rows.map((r) => [r.mint, r.raw, r.amount]),
    [
      ["MintA", "1500000", 1.5],
      ["MintC", "1", 1],
    ],
  );
  assert.equal(looksLikeNft(rows[1]), true);
  assert.equal(looksLikeNft(rows[0]), false);
});
