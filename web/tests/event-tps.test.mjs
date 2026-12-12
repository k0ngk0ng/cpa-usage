import test from "node:test";
import assert from "node:assert/strict";
import { formatOutputTPS } from "../src/lib/utils.ts";

test("output TPS uses total output and the full event latency in milliseconds", () => {
  assert.equal(formatOutputTPS(180, 2500), "72.0");
  assert.equal(formatOutputTPS(15, 250), "60.0");
  assert.equal(formatOutputTPS(20, 3000), "6.7");
});

test("very slow and fast events keep a compact, meaningful rate", () => {
  assert.equal(formatOutputTPS(1, 60000), "<0.1");
  assert.equal(formatOutputTPS(1200, 100), "12.0K");
});

test("events without usable output or latency have no rate", () => {
  for (const missing of [undefined, null, 0, -1, NaN, Infinity]) {
    assert.equal(formatOutputTPS(100, missing), "—");
    assert.equal(formatOutputTPS(missing, 1000), "—");
  }
});
