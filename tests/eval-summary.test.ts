import assert from "node:assert/strict";
import { test } from "node:test";
import { deltaCell, kind, markdown, outcome, pool, rateCell, type Loaded, type RunRecord } from "../scripts/eval-summary.ts";

const fp = { case: "c1", skill: "s1", listing: "l1" };
const run = (c: string, arm: string, passed: boolean, skills: string[] = [], error: string | null = null): RunRecord => ({
  case: c,
  arm,
  passed,
  error,
  graders: [],
  skills,
  tokens: { input: 10, cacheCreate: 0, cacheRead: 90, output: 100, thinking: 0 },
  durationMs: 4000,
  agentCostUsd: 0.1,
  judgeCostUsd: 0,
});
const loaded = (runs: RunRecord[], path = ".", fps: Record<string, typeof fp> = {}): Loaded => ({
  manifest: {
    runId: "r",
    claudeCode: "2.1.334 (Claude Code)",
    model: "claude-haiku-5-5",
    judgeModel: "claude-sonnet-5-5",
    plugin: { version: "1.0.0", path, commit: "abcdef0123", dirty: false },
    fingerprints: Object.fromEntries(runs.map((r) => [r.case, fps[r.case] ?? fp])),
  },
  runs,
});

test("case kinds", () => {
  assert.equal(kind("verify-trigger-near-miss-2"), "near-miss");
  assert.equal(kind("verify-trigger-reworded-2"), "positive");
  assert.equal(kind("verify-behavior-1"), "behavior");
});

test("rate and delta cells carry intervals and mark significant gains", () => {
  assert.equal(rateCell({ k: 9, n: 10 }), "9/10 (60%–98%)");
  assert.equal(rateCell({ k: 0, n: 0 }), "–");
  assert.equal(deltaCell({ k: 3, n: 3 }, { k: 0, n: 3 }), "+100 pp [+21, +100] ▲");
  assert.equal(deltaCell({ k: 2, n: 3 }, { k: 1, n: 3 }).endsWith("]"), true);
});

test("stale runs and runs against other plugin copies are not counted", () => {
  const current = () => fp;
  const fresh = loaded([run("x-behavior-1", "with", true, ["pm-essential-skills:x"]), run("x-behavior-1", "without", false)]);
  const stale = loaded([run("x-behavior-1", "with", false)], ".", { "x-behavior-1": { ...fp, skill: "old" } });
  const variant = loaded([run("x-behavior-1", "with", false)], "tmp/variant");
  const { cells, meta } = pool([fresh, stale, variant], current);
  const cell = cells.get("x-behavior-1\u0000claude-haiku-5-5");
  assert.deepEqual(cell?.with, { k: 1, n: 1 });
  assert.deepEqual(cell?.without, { k: 0, n: 1 });
  assert.deepEqual(cell?.fired, { k: 1, n: 1 });
  assert.equal(meta.stale, 1);
});

test("behavior runs carry over from a listing whose only change was another skill's description", () => {
  const current = () => fp;
  const old = { ...fp, listing: "l0" };
  const carry = [{ from: "l0", to: "l1", changed: ["y"], note: "only y's description changed" }];
  const recs = loaded([run("x-behavior-1", "with", true), run("y-behavior-1", "with", true), run("x-trigger-direct-1", "with", true)], ".", {
    "x-behavior-1": old,
    "y-behavior-1": old,
    "x-trigger-direct-1": old,
  });
  const { cells, meta } = pool([recs], current, carry);
  assert.deepEqual(cells.get("x-behavior-1\u0000claude-haiku-5-5")?.with, { k: 1, n: 1 });
  assert.equal(cells.has("y-behavior-1\u0000claude-haiku-5-5"), false);
  assert.equal(cells.has("x-trigger-direct-1\u0000claude-haiku-5-5"), false);
  assert.equal(meta.carried, 1);
  assert.equal(meta.stale, 2);
  assert.match(markdown({ cells, meta }), /1 behavior run carried over/);
});

test("a cut-off run without a passing grader fails, and the report names versions", () => {
  const p = pool([loaded([run("x-trigger-direct-1", "with", true, ["pm-essential-skills:x"], "Reached maximum number of turns (4)")])], () => fp);
  assert.deepEqual(p.cells.get("x-trigger-direct-1\u0000claude-haiku-5-5")?.with, { k: 0, n: 1 });
  const md = markdown(p);
  assert.match(md, /Claude Code 2\.1\.334; plugin commits abcdef0; judge claude-sonnet-5-5/);
  assert.match(md, /\| x-trigger-direct-1 \| claude-haiku-5-5 \| 0\/1 \(0%–79%\) \|/);
});

test("a trigger run cut off by the turn limit keeps its grader verdict; other errors do not count", () => {
  const graded = (passed: boolean, error: string | null, c = "x-trigger-near-miss-1"): RunRecord => ({
    ...run(c, "with", false, [], error),
    graders: [{ name: "skill-silent", passed, scored: true, votes: null }],
  });
  const maxTurns = "exit 1: Reached maximum number of turns (4)";
  assert.equal(outcome(graded(true, maxTurns)), true);
  assert.equal(outcome(graded(false, maxTurns)), false);
  assert.equal(outcome(graded(true, "cannot list tmp")), null);
  assert.equal(outcome(graded(true, maxTurns, "x-behavior-1")), false);
});

test("a run stopped by the usage limit measured nothing, even in a behavior case", () => {
  const limited = { ...run("x-behavior-1", "with", false, [], "exit 1: You've hit your 5-hour limit · resets 7:50pm"), graders: [] };
  assert.equal(outcome(limited), null);
});

test("trigger results are reported per case set, so tuned cases cannot hide a generalization gap", () => {
  const p = pool([loaded([
    run("x-trigger-direct-1", "with", true),
    run("x-trigger-reworded-9", "with", false),
    run("x-trigger-near-miss-9", "with", true),
  ])], () => fp);
  const md = markdown(p, (c) => (c.endsWith("-9") ? "blind" : "development"));
  assert.match(md, /\| claude-haiku-5-5 \| blind \| 0\/1 \(0%–79%\) \| 1\/1 \(21%–100%\) \|/);
  assert.match(md, /\| claude-haiku-5-5 \| development \| 1\/1 \(21%–100%\) \| – \|/);
});
