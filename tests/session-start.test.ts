import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, test } from "node:test";
import { commitsSince } from "../hooks/session-start.ts";

const HOOK = join(import.meta.dirname, "..", "hooks", "session-start.ts");
const HAS_GIT = spawnSync("git", ["--version"]).status === 0; // runtime-allow: environment guard
// The temp dir can sit inside a repository (some sandboxes point TMP there); stop git from finding it.
process.env.GIT_CEILING_DIRECTORIES = tmpdir();

type Output = { systemMessage: string; hookSpecificOutput: { hookEventName: string; additionalContext: string } };

let cwd: string;

beforeEach(() => {
  cwd = mkdtempSync(join(tmpdir(), "session-start-test-"));
});

afterEach(() => {
  rmSync(cwd, { recursive: true, force: true });
});

function runHook(payload: unknown, env: Record<string, string> = {}): Output | null {
  const result = spawnSync(process.execPath, [HOOK], { input: JSON.stringify(payload), encoding: "utf8", env: { ...process.env, ...env }, timeout: 20_000 });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout ? (JSON.parse(result.stdout) as Output) : null;
}

function writeHandoff(text = "# Handoff: csv export\n**Next action:** fix encoding", hoursOld = 0): void {
  const path = join(cwd, "HANDOFF.md");
  writeFileSync(path, text, "utf8");
  const stamp = Date.now() / 1000 - hoursOld * 3600;
  utimesSync(path, stamp, stamp);
}

function git(args: string[], hoursAgo = 0): void {
  const stamp = `@${Math.floor(Date.now() / 1000 - hoursAgo * 3600)} +0000`;
  const env = { ...process.env, GIT_AUTHOR_DATE: stamp, GIT_COMMITTER_DATE: stamp };
  execFileSync("git", ["-c", "user.email=t@example.invalid", "-c", "user.name=t", ...args], { cwd, env, stdio: "ignore" });
}

function context(output: Output | null): string {
  assert.ok(output, "expected hook output");
  return output.hookSpecificOutput.additionalContext;
}

describe("session-start hook", () => {
  test("clear loads a fresh handoff", () => {
    writeHandoff();
    const output = runHook({ source: "clear", cwd });
    assert.equal(output?.hookSpecificOutput.hookEventName, "SessionStart");
    assert.match(context(output), /fix encoding/);
    assert.match(context(output), /Delete HANDOFF\.md/);
    assert.match(output!.systemMessage, /continue/);
  });

  test("startup loads a fresh handoff", () => {
    writeHandoff();
    assert.notEqual(runHook({ source: "startup", cwd }), null);
  });

  test("an old handoff is ignored unless the age limit is raised", () => {
    writeHandoff(undefined, 100);
    assert.equal(runHook({ source: "clear", cwd }), null);
    assert.notEqual(runHook({ source: "clear", cwd }, { PM_HANDOFF_MAX_AGE_HOURS: "200" }), null);
  });

  test("commits after the handoff are flagged", { skip: !HAS_GIT }, () => {
    git(["init", "-q"]);
    writeFileSync(join(cwd, "a.txt"), "a");
    git(["add", "-A"]);
    git(["commit", "-qm", "before"], 3);
    writeHandoff(undefined, 2);
    assert.doesNotMatch(context(runHook({ source: "clear", cwd })), /since the handoff/);
    assert.deepEqual(commitsSince(cwd, Date.now() - 2 * 3_600_000), []);
    writeFileSync(join(cwd, "b.txt"), "b");
    git(["add", "-A"]);
    git(["commit", "-qm", "after the handoff"]);
    const output = runHook({ source: "clear", cwd });
    assert.match(context(output), /1 commit since the handoff/);
    assert.match(context(output), /after the handoff/);
    assert.match(output!.systemMessage, /1 commit since/);
    const later = commitsSince(cwd, Date.now() - 2 * 3_600_000);
    assert.equal(later.length, 1);
    assert.match(later[0]!, /after the handoff/);
  });

  test("outside a repository there is no staleness note", () => {
    writeHandoff(undefined, 2);
    assert.doesNotMatch(context(runHook({ source: "clear", cwd })), /since the handoff/);
    assert.deepEqual(commitsSince(cwd, Date.now()), []);
  });

  test("no handoff means no output", () => {
    assert.equal(runHook({ source: "clear", cwd }), null);
  });

  test("compact does not reload the handoff", () => {
    writeHandoff();
    assert.equal(runHook({ source: "compact", cwd }), null);
  });

  test("a long handoff is truncated", () => {
    writeHandoff("x".repeat(20_000));
    const text = context(runHook({ source: "clear", cwd }));
    assert.ok(text.length < 10_000);
    assert.match(text, /truncated/);
  });

  test("resume is silent", () => {
    writeHandoff();
    assert.equal(runHook({ source: "resume", cwd, context_tokens: 182_340, prompt_cache_likely_expired: true }), null);
  });

  test("subagents do not load the handoff", () => {
    writeHandoff();
    assert.equal(runHook({ source: "startup", cwd, agent_id: "a1" }), null);
  });

  test("a leftover BACKLOG.md is ignored", () => {
    writeFileSync(join(cwd, "BACKLOG.md"), "- [ ] leave rota\n", "utf8");
    assert.equal(runHook({ source: "startup", cwd }), null);
  });

  test("bad input is ignored", () => {
    const result = spawnSync(process.execPath, [HOOK], { input: "not json", encoding: "utf8", timeout: 20_000 });
    assert.deepEqual([result.status, result.stdout], [0, ""]);
  });
});
