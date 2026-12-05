import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fingerprints, strayEvalDirs } from "../scripts/eval-run.ts";

test("a skill's SOURCES.md, which the model never loads, does not change its fingerprint", () => {
  const root = mkdtempSync(join(tmpdir(), "eval-run-test-"));
  try {
    mkdirSync(join(root, "skills", "plan-first"), { recursive: true });
    mkdirSync(join(root, "evals", "plan-first-trigger-direct-1"), { recursive: true });
    writeFileSync(join(root, "skills", "plan-first", "SKILL.md"), "---\nname: plan-first\ndescription: x\n---\nbody\n");
    writeFileSync(join(root, "evals", "plan-first-trigger-direct-1", "prompt.md"), "hi\n");
    const before = fingerprints(root, "plan-first-trigger-direct-1");
    writeFileSync(join(root, "skills", "plan-first", "SOURCES.md"), "# Sources\n");
    assert.deepEqual(fingerprints(root, "plan-first-trigger-direct-1"), before);
    writeFileSync(join(root, "skills", "plan-first", "EXAMPLES.md"), "loaded on demand\n");
    assert.notEqual(fingerprints(root, "plan-first-trigger-direct-1").skill, before.skill);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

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
