import assert from "node:assert/strict";
import { test } from "node:test";
import { better, markdown, rows } from "../scripts/eval-summary.ts";

const run = (passed: boolean, error: string | null = null) => ({ passed, costUsd: 0.1, judgeCostUsd: 0.05, durationSeconds: 20, error });

test("pass rates, delta and cost per case", () => {
  const [row] = rows({
    startedAt: "2026-12-01T00:00:00Z",
    suite: { modelOverride: "claude-opus-5-5", ablation: "with-without" },
    cases: [{ name: "verify-behavior-1", arms: { with: [run(true), run(true), run(false)], without: [run(false), run(false), run(true)] } }],
  });
  assert.equal(row?.withPass, "2/3");
  assert.equal(row?.withoutPass, "1/3");
  assert.ok(Math.abs((row?.delta ?? 0) - 1 / 3) < 1e-9);
  assert.ok(Math.abs((row?.costUsd ?? 0) - 0.9) < 1e-9);
  assert.match(markdown(row ? [row] : []), /\| verify-behavior-1 \| claude-opus-5-5 \| 2\/3 \| 1\/3 \| \+33 pp \| \$0\.90 \| 20 s \|/);
});

test("a run that errored never counts as a pass, and a missing arm has no delta", () => {
  const [row] = rows({
    startedAt: "2026-12-01T00:00:00Z",
    suite: { ablation: "none" },
    cases: [{ name: "x", arms: { with: [run(true, "timeout")] } }],
  });
  assert.equal(row?.withPass, "0/1");
  assert.equal(row?.withoutPass, "–");
  assert.equal(row?.delta, null);
  assert.equal(row?.model, "default");
});

test("a clean result beats a later one that hit errors", () => {
  const base = { case: "x", model: "m", withPass: "3/3", withoutPass: "0/3", delta: 1, costUsd: 1, secondsPerRun: 1 };
  const clean = { at: "2026-12-01T00:00:00Z", row: { ...base, errors: 0 } };
  const failed = { at: "2026-12-02T00:00:00Z", row: { ...base, errors: 2 } };
  assert.equal(better(failed, clean), false);
  assert.equal(better(clean, failed), true);
  assert.equal(better({ ...clean, at: "2026-12-03T00:00:00Z" }, clean), true);
});
