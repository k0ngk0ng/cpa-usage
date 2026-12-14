import test from "node:test";
import assert from "node:assert/strict";
import { formatOutputTPS } from "../src/lib/utils.ts";

const event = { output_tokens: 52, latency_ms: 11830, ttft_ms: 11040, stream: true };

test("estimated output TPS excludes TTFT using the original millisecond values", () => {
  assert.equal(formatOutputTPS(event), "≈65.8");
  assert.equal(formatOutputTPS({ ...event, latency_ms: 11834, ttft_ms: 11036 }), "≈65.2");
  assert.equal(formatOutputTPS({ output_tokens: 180, latency_ms: 2500, ttft_ms: 500 }), "≈90.0");
});

test("missing or unusable TTFT and non-streaming events show a labeled full-call average", () => {
  for (const ttft_ms of [undefined, null, 0, -1, NaN, Infinity, 11830, 11831]) {
    assert.equal(formatOutputTPS({ ...event, ttft_ms }), "avg 4.4");
  }
  assert.equal(formatOutputTPS({ ...event, stream: false }), "avg 4.4");
});

test("very slow and fast events keep a compact, meaningful rate", () => {
  assert.equal(formatOutputTPS({ ...event, output_tokens: 1, latency_ms: 71040 }), "<0.1");
  assert.equal(formatOutputTPS({ ...event, output_tokens: 1200, latency_ms: 11140 }), "≈12.0K");
  assert.equal(formatOutputTPS({ output_tokens: 1, latency_ms: 60000 }), "avg <0.1");
});

test("events without usable output or latency have no rate", () => {
  for (const missing of [undefined, null, 0, -1, NaN, Infinity]) {
    assert.equal(formatOutputTPS({ ...event, latency_ms: missing }), "—");
    assert.equal(formatOutputTPS({ ...event, output_tokens: missing }), "—");
  }
});
