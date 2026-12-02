import assert from "node:assert/strict";
import { test } from "node:test";
import { harvestTrace, newcombe, wilson } from "../scripts/eval-stats.ts";

const near = (actual: number, expected: number) => assert.ok(Math.abs(actual - expected) < 0.001, `${actual} != ${expected}`);

test("wilson 95% interval for 9 of 10", () => {
  const [lo, hi] = wilson(9, 10);
  near(lo, 0.5958);
  near(hi, 0.9821);
});

test("wilson interval for 0 of 3 starts at zero", () => {
  const [lo, hi] = wilson(0, 3);
  assert.equal(lo, 0);
  near(hi, 0.5615);
});

test("newcombe difference interval for 3/3 against 0/3", () => {
  const [lo, hi] = newcombe(3, 3, 0, 3);
  near(lo, 0.2059);
  near(hi, 1);
});

test("newcombe interval spans zero for 2/3 against 1/3", () => {
  const [lo, hi] = newcombe(2, 3, 1, 3);
  assert.ok(lo < 0 && hi > 0);
});

const trace = [
  { type: "system", subtype: "init", model: "claude-haiku-5-5", claude_code_version: "2.1.334" },
  { type: "assistant", message: { content: [{ type: "tool_use", name: "Skill", input: { skill: "pm-essential-skills:humanize" } }] } },
  { type: "assistant", message: { content: [{ type: "tool_use", name: "Read", input: { file_path: "x" } }] } },
  {
    type: "result",
    num_turns: 2,
    duration_ms: 2195,
    duration_api_ms: 1930,
    total_cost_usd: 0.0016,
    result: "Hi team",
    usage: { input_tokens: 2, cache_creation_input_tokens: 7302, cache_read_input_tokens: 6088, output_tokens: 246, output_tokens_details: { thinking_tokens: 137 } },
    modelUsage: { "claude-haiku-5-5": {} },
  },
]
  .map((e) => JSON.stringify(e))
  .join("\n");

test("harvestTrace extracts tokens, latency, turns, skills and models", () => {
  const h = harvestTrace(trace);
  assert.deepEqual(h.tokens, { input: 2, cacheCreate: 7302, cacheRead: 6088, output: 246, thinking: 137 });
  assert.equal(h.durationMs, 2195);
  assert.equal(h.apiMs, 1930);
  assert.equal(h.turns, 2);
  assert.deepEqual(h.skills, ["pm-essential-skills:humanize"]);
  assert.deepEqual(h.tools, ["Skill", "Read"]);
  assert.deepEqual(h.models, ["claude-haiku-5-5"]);
  assert.equal(h.claudeCodeVersion, "2.1.334");
  assert.equal(h.resultChars, 7);
});

test("harvestTrace tolerates a trace with no result line", () => {
  const h = harvestTrace('{"type":"system","subtype":"init","model":"m"}\nnot json');
  assert.equal(h.tokens, null);
  assert.deepEqual(h.skills, []);
});
