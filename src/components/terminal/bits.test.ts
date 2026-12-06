import assert from "node:assert/strict";
import { test } from "node:test";
import { age, compact } from "./bits";

test("terminal formatting: age and compact money", () => {
  const now = Date.parse("2026-12-05T12:00:00Z");
  assert.equal(age("2026-12-05T11:30:00Z", now), "30m");
  assert.equal(age("2026-12-05T02:00:00Z", now), "10h");
  assert.equal(age("2026-11-20T12:00:00Z", now), "15d");
  assert.equal(age("2025-12-05T12:00:00Z", now), "12mo");
  assert.equal(age(null, now), "–");
  assert.equal(compact(1_830_000_000), "$1.83B");
  assert.equal(compact(4_120_000), "$4.12M");
  assert.equal(compact(520_000), "$520.0K");
  assert.equal(compact(null), "–");
});
