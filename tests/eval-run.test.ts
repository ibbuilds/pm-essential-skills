import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { strayEvalDirs } from "../scripts/eval-run.ts";

test("finds eval cases outside the eval dir, which claude plugin eval would also run", () => {
  const root = mkdtempSync(join(tmpdir(), "eval-run-test-"));
  try {
    const caseDir = (...parts: string[]) => {
      mkdirSync(join(root, ...parts), { recursive: true });
      writeFileSync(join(root, ...parts, "prompt.md"), "hi\n");
    };
    caseDir("evals", "a-trigger-direct-1");
    caseDir("node_modules", "x", "evals", "b-trigger-direct-1");
    assert.deepEqual(strayEvalDirs(root, "evals"), []);
    caseDir("tmp", "variants", "v1", "evals", "a-trigger-direct-1");
    assert.deepEqual(strayEvalDirs(root, "evals"), [join("tmp", "variants", "v1", "evals")]);
    // Another eval dir only collides with folders of its own name, not with evals/.
    caseDir("judge-evals", "j-1");
    assert.deepEqual(strayEvalDirs(root, "judge-evals"), []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
