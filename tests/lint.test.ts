import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, test } from "node:test";
import { lintRepo } from "../scripts/lint.ts";

const GOOD_DESCRIPTION = 'Plan stress-test. Call it before replying, instead of answering directly, when the user says "grill me" or "poke holes in this", even when the plan looks finished.';
const USER_INVOKED = "description: x\ndisable-model-invocation: true";

function quote(text: string): string {
  return `'${text.replaceAll("'", "''")}'`;
}

let root: string;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "lint-test-"));
  mkdirSync(join(root, "skills"));
  mkdirSync(join(root, "evals"));
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

function write(relative: string, text: string): string {
  const path = join(root, relative);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text, "utf8");
  return path;
}

function skill(name: string, frontmatter: string, body = "Ask one question at a time.\n"): string {
  return write(`skills/${name}/SKILL.md`, `---\n${frontmatter}\n---\n\n${body}`);
}

function evalCase(name: string, grader: string | null = "---\ntype: llm\n---\n\nPASS if it asks one question.\n"): void {
  write(`evals/${name}/prompt.md`, "---\nmax_turns: 4\n---\n\nGrill me on my plan.\n");
  if (grader !== null) write(`evals/${name}/graders/criteria.md`, grader);
}

function problems(): string[] {
  return lintRepo(root)[0];
}

function assertOneProblem(fragment: string): void {
  const found = problems();
  assert.equal(found.length, 1, found.join("\n"));
  assert.ok(found[0]!.includes(fragment), `${found[0]} should include ${fragment}`);
}

describe("skills", () => {
  test("valid model-invoked skill with trigger case passes", () => {
    skill("grilling", `name: grilling\ndescription: ${quote(GOOD_DESCRIPTION)}`);
    evalCase("grilling-trigger-direct-1");
    assert.deepEqual(problems(), []);
  });

  test("empty repository passes", () => {
    assert.deepEqual(lintRepo(root), [[], 0, 0]);
  });

  test("model-invoked description says to call it before answering directly", () => {
    skill("grilling", "description: Interviews the user about a plan. Use when the user says grill me.");
    evalCase("grilling-trigger-direct-1");
    assertOneProblem("'Call it before");
  });

  test("user-invoked skill needs no trigger phrase or case", () => {
    skill("grill-me", "description: A relentless interview about your plan.\ndisable-model-invocation: true");
    assert.deepEqual(problems(), []);
  });

  test("model-invoked skill needs a trigger case", () => {
    skill("grilling", `description: ${quote(GOOD_DESCRIPTION)}`);
    assertOneProblem("grilling-trigger-");
  });

  test("long description is rejected", () => {
    skill("grilling", `description: 'Call it before replying, instead of answering directly, when ${"x".repeat(500)}'`);
    evalCase("grilling-trigger-direct-1");
    assertOneProblem("characters");
  });

  test("multi-line description is rejected", () => {
    skill("grilling", "description: Call it before replying, instead of answering directly, when the user says grill me,\n  even when the plan looks done.");
    evalCase("grilling-trigger-direct-1");
    assertOneProblem("single line");
  });

  test("block scalar description is rejected", () => {
    skill("grilling", "description: >\n  Call it before replying, instead of answering directly, when the user says grill me.");
    evalCase("grilling-trigger-direct-1");
    assertOneProblem("single line");
  });

  test("unquoted colon reports a YAML error", () => {
    skill("grilling", "description: Use when: the user says grill me");
    assertOneProblem("not valid YAML");
  });

  test("missing frontmatter is reported", () => {
    write("skills/grilling/SKILL.md", "# Grilling\n");
    assertOneProblem("missing YAML frontmatter");
  });

  test("name must match folder", () => {
    skill("grilling", `name: grill\ndescription: ${quote(GOOD_DESCRIPTION)}`);
    evalCase("grilling-trigger-direct-1");
    assertOneProblem("must match the folder name");
  });

  test("plugin name prefix is rejected", () => {
    write(".claude-plugin/plugin.json", '{"name": "demo-pack"}');
    skill("demo-pack-grill", USER_INVOKED);
    assertOneProblem("repeat the plugin name");
  });

  test("prefix check needs a plugin manifest", () => {
    skill("demo-pack-grill", USER_INVOKED);
    assert.deepEqual(problems(), []);
  });

  test("names longer than three words are rejected", () => {
    skill("one-two-three-four", USER_INVOKED);
    assertOneProblem("at most three words");
  });

  test("word budget depends on type", () => {
    const body = "word ".repeat(600);
    skill("verify-done", USER_INVOKED, body);
    assertOneProblem("budget");
    skill("verify-done", `${USER_INVOKED}\nmetadata:\n  type: discipline`, body);
    assert.deepEqual(problems(), []);
  });

  test("unknown type is rejected", () => {
    skill("grilling", `${USER_INVOKED}\nmetadata:\n  type: workflow`);
    assertOneProblem("metadata.type");
  });

  test("byte cap", () => {
    skill("grilling", `${USER_INVOKED}\nmetadata:\n  type: discipline`, "a".repeat(21_000));
    assertOneProblem("hard cap");
  });

  test("at-link is rejected but scoped packages are not", () => {
    skill("grilling", USER_INVOKED, "Read @REFERENCE.md first. Install @types/node.\n");
    assertOneProblem("force-loads");
  });

  test("links must exist and stay inside the skill", () => {
    skill("grilling", USER_INVOKED, "See [format](FORMAT.md) and [web](https://example.com).\n");
    assertOneProblem("missing file");
    write("skills/grilling/FORMAT.md", "Format\n");
    assert.deepEqual(problems(), []);
    write("skills/other/SKILL.md", "---\ndescription: x\ndisable-model-invocation: true\n---\n");
    skill("grilling", USER_INVOKED, "See [other](../other/SKILL.md).\n");
    assertOneProblem("leaves the skill folder");
  });

  test("reference files stay one level deep", () => {
    skill("grilling", USER_INVOKED);
    write("skills/grilling/assets/TEMPLATE.md", "ok\n");
    assert.deepEqual(problems(), []);
    write("skills/grilling/references/DEEP.md", "nested\n");
    assertOneProblem("nested");
  });

  test("CRLF files are accepted", () => {
    const path = skill("grilling", USER_INVOKED);
    writeFileSync(path, readFileSync(path, "utf8").replaceAll("\n", "\r\n"));
    assert.deepEqual(problems(), []);
  });

  test("YAML quoting, comments and inline maps in frontmatter are understood", () => {
    skill("grilling", `description: ${quote("It's a 'quoted' Use when thing")} # why\ndisable-model-invocation: true\nmetadata: {type: reference}`);
    evalCase("grilling-trigger-direct-1");
    assert.deepEqual(problems(), []);
  });
});

describe("eval cases", () => {
  test("case needs a grader", () => {
    evalCase("grilling-trigger-direct-1", null);
    assertOneProblem("at least one grader");
  });

  test("grader type must be known", () => {
    evalCase("grilling-trigger-direct-1", "---\ntype: judge\n---\n");
    assertOneProblem("type must be one of");
  });

  test("case needs a prompt", () => {
    write("evals/empty-case/graders/criteria.md", "---\ntype: llm\n---\nPASS\n");
    assertOneProblem("prompt.md or case.yaml");
  });

  test("case.yaml name must match folder", () => {
    evalCase("pause-behavior-1");
    write("evals/pause-behavior-1/case.yaml", 'schema_version: "1.1"\nname: handoff-behavior-1\n');
    assertOneProblem("must match the folder name");
  });

  test("case.yaml with a matching name and a nested map passes", () => {
    evalCase("pause-behavior-1");
    write("evals/pause-behavior-1/case.yaml", 'schema_version: "1.1"\nname: pause-behavior-1\ncontext:\n  scaffold_script: setup.sh\n');
    assert.deepEqual(problems(), []);
  });

  test("invalid case.yaml is reported", () => {
    evalCase("pause-behavior-1");
    write("evals/pause-behavior-1/case.yaml", "name: pause-behavior-1\ndescription: a: b\n");
    assertOneProblem("case.yaml is not valid YAML");
  });

  test("inline regex flags are rejected", () => {
    evalCase("pause-behavior-1", "---\ntype: regex\npattern: '(?i)backlog'\n---\n");
    assertOneProblem("inline flags");
  });

  test("results folder is ignored", () => {
    write("evals/results/2026/report.html", "<html></html>");
    assert.deepEqual(problems(), []);
  });
});
