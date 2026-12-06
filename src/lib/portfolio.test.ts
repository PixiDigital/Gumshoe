import assert from "node:assert/strict";
import { test } from "node:test";
import { sanitizePositions, totals, viewPosition, type Position } from "./portfolio";

const p = (amount: number, buyPrice: number): Position => ({ address: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", symbol: "BONK", name: "Bonk", image: null, amount, buyPrice, addedAt: "" });

test("profit and loss per position", () => {
  const v = viewPosition(p(100, 2), 3);
  assert.equal(v.value, 300);
  assert.equal(v.cost, 200);
  assert.equal(v.pnl, 100);
  assert.equal(v.pnlPct, 50);
  const loss = viewPosition(p(10, 5), 4);
  assert.equal(loss.pnl, -10);
  assert.equal(loss.pnlPct, -20);
  const noPrice = viewPosition(p(10, 5), null);
  assert.equal(noPrice.value, null);
  assert.equal(noPrice.pnl, null);
  assert.equal(viewPosition(p(10, 0), 1).pnlPct, null);
});

test("totals skip positions without a price", () => {
  const t = totals([viewPosition(p(100, 2), 3), viewPosition(p(10, 5), 4), viewPosition(p(1, 1), null)]);
  assert.equal(t.value, 340);
  assert.equal(t.cost, 250);
  assert.equal(t.pnl, 90);
  assert.equal(t.pnlPct, 36);
  assert.equal(t.unpriced, 1);
});

test("sanitizePositions drops tampered storage data", () => {
  const clean = sanitizePositions([
    p(5, 1),
    { address: "<script>", amount: 1, buyPrice: 1 },
    { address: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", amount: -1, buyPrice: 1 },
    { address: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", amount: 1, buyPrice: 1, image: "javascript:alert(1)" },
    null,
  ]);
  assert.equal(clean.length, 2);
  assert.equal(clean[1].image, null);
  assert.deepEqual(sanitizePositions("nope"), []);
});
