// Run `claude plugin eval` and record everything needed to reproduce and audit the result.
//
// Usage:
//   node scripts/eval-run.ts --case '<glob>' --model <model-id> [--runs 5] [--ablation with-without|none]
//     [--judge-model claude-sonnet-5-5] [--allow-tools Write] [--max-cost-usd 2] [--plugin <dir>] [--record-dir evals/runs]
//
// Writes <record-dir>/<run-id>/manifest.json (versions, commit, config, fingerprints, environment)
// and runs.jsonl (one line per run: grader verdicts, judge votes, skills invoked, tokens, latency, cost).
// Raw sandboxes are harvested and removed; the raw aggregate stays under tmp/eval-runs/<run-id>/.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { arch, release, tmpdir } from "node:os";
import { basename, dirname, join, relative, resolve } from "node:path";
import { harvestTrace } from "./eval-stats.ts";

type Grader = { name: string; passed: boolean; scored?: boolean; judgeVotes?: boolean[]; explanation?: string };
type RawRun = { passed: boolean; score: number; error: string | null; costUsd: number; judgeCostUsd?: number; durationSeconds: number; tracePath?: string; graders?: Grader[] };
type RawCase = { name: string; arms: Record<string, RawRun[]> };
type Aggregate = { claudeVersion: string; startedAt: string; costUsd: number; partial: boolean; partialReason?: string; suite: Record<string, unknown>; cases: RawCase[] };

function sha(paths: string[], root: string): string {
  const h = createHash("sha256");
  for (const p of paths.sort()) h.update(relative(root, p).replace(/\\/g, "/") + "\0" + readFileSync(p, "utf8").replace(/\r\n/g, "\n") + "\0");
  return h.digest("hex").slice(0, 16);
}

function files(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((e) => {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) return e === "results" ? [] : files(p);
    return /\.jsonl$/.test(e) ? [] : [p];
  });
}

/** Fingerprints that decide whether a recorded result still describes the current files. */
export function fingerprints(plugin: string, caseName: string, evalDir = "evals") {
  const skill = caseName.replace(/-(trigger|behavior)-.*$/, "");
  const skillFiles = readdirSync(join(plugin, "skills")).map((s) => join(plugin, "skills", s, "SKILL.md"));
  const listing = createHash("sha256");
  for (const f of skillFiles.sort()) listing.update((readFileSync(f, "utf8").replace(/\r\n/g, "\n").match(/^---\n[\s\S]*?\n---/) ?? [""])[0]);
  return {
    case: sha(files(join(plugin, evalDir, caseName)), plugin),
    // SOURCES.md is maintainer provenance: no skill links it and the model never loads it.
    skill: sha(files(join(plugin, "skills", skill)).filter((p) => basename(p) !== "SOURCES.md"), plugin),
    listing: listing.digest("hex").slice(0, 16),
  };
}

/**
 * Directories named like the eval dir, outside it, that hold case folders. `claude plugin eval` runs every
 * matching case it finds under the plugin, so a stray copy (say, a plugin variant under tmp/) multiplies the run.
 */
export function strayEvalDirs(plugin: string, evalDir: string): string[] {
  const found: string[] = [];
  const own = resolve(plugin, evalDir);
  const name = basename(own);
  const walk = (dir: string, depth: number) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      if (!e.isDirectory() || e.name === "node_modules" || e.name.startsWith(".")) continue;
      const p = join(dir, e.name);
      if (e.name === name && resolve(p) !== own && readdirSync(p, { withFileTypes: true }).some((c) => c.isDirectory() && existsSync(join(p, c.name, "prompt.md")))) {
        found.push(relative(plugin, p));
      } else if (depth < 5 && resolve(p) !== own) walk(p, depth + 1);
    }
  };
  walk(plugin, 0);
  return found;
}

function sh(cmd: string, args: string[], cwd: string): string {
  const r = spawnSync(cmd, args, { cwd, encoding: "utf8", shell: process.platform === "win32" });
  return (r.stdout ?? "").trim();
}

function arg(args: string[], name: string, fallback?: string): string | undefined {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
}

function main(): number {
  const args = process.argv.slice(2);
  const caseGlob = arg(args, "--case");
  const model = arg(args, "--model");
  if (!caseGlob || !model) {
    console.error("usage: node scripts/eval-run.ts --case <glob> --model <model-id> [options]");
    return 64;
  }
  const repo = resolve(".");
  const plugin = resolve(arg(args, "--plugin", ".")!);
  const runs = arg(args, "--runs", "5")!;
  const ablation = arg(args, "--ablation", caseGlob.includes("behavior") ? "with-without" : "none")!;
  const judge = arg(args, "--judge-model", "claude-sonnet-5-5")!;
  const maxCost = arg(args, "--max-cost-usd", "5")!;
  const allowTools = arg(args, "--allow-tools");
  const evalDir = arg(args, "--eval-dir", "evals")!;
  const recordRoot = resolve(arg(args, "--record-dir", join(repo, "evals", "runs"))!);
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  // --harvest <raw dir>: record a finished `claude plugin eval` whose recorder died, without rerunning it.
  const harvest = arg(args, "--harvest");
  const runId = harvest ? basename(resolve(harvest)) : `${stamp}-${model.replace(/^claude-/, "")}-${caseGlob.replace(/[^a-z0-9-]+/gi, "")}`;
  const rawDir = harvest ? resolve(harvest) : join(repo, "tmp", "eval-runs", runId);
  // Keep sandboxes outside the repo: a sandbox inside it would load this repo's CLAUDE.md and settings.
  const sandboxRoot = process.env.EVAL_TMP ?? join(process.env.LOCALAPPDATA ? join(process.env.LOCALAPPDATA, "Temp") : tmpdir(), "pm-evals");
  mkdirSync(rawDir, { recursive: true });
  mkdirSync(sandboxRoot, { recursive: true });

  const evalArgs = ["plugin", "eval", plugin, "--case", caseGlob, "--runs", runs, "--model", model, "--judge-model", judge, "--ablation", ablation,
    "--eval-dir", evalDir, "--scaffold", "--keep-temp", "--no-publish", "--max-cost-usd", maxCost, "--output-dir", rawDir, "--report", join(rawDir, "report.html")];
  const concurrency = arg(args, "--concurrency");
  if (concurrency) evalArgs.push("--concurrency", concurrency);
  // Background runs cannot answer the trust prompt; pass this only for copies of this repo you built yourself.
  if (args.includes("--trust-plugin")) evalArgs.push("--trust-plugin");
  if (allowTools) evalArgs.push("--allow-tools", ...allowTools.split(","));
  const env: NodeJS.ProcessEnv = { ...process.env, TMP: sandboxRoot, TEMP: sandboxRoot };
  if (process.platform === "win32") env.Path = `C:\\Program Files\\Git\\bin;${env.Path ?? env.PATH ?? ""}`;

  const stray = harvest ? [] : strayEvalDirs(plugin, evalDir);
  if (stray.length) {
    console.error(`eval cases outside ${evalDir} would also run; move them out of the plugin first: ${stray.join(", ")}`);
    return 65;
  }
  const pluginJson = JSON.parse(readFileSync(join(plugin, ".claude-plugin", "plugin.json"), "utf8"));
  const manifest = {
    runId,
    startedAt: new Date().toISOString(),
    claudeCode: sh("claude", ["--version"], repo),
    model,
    judgeModel: judge,
    plugin: {
      name: pluginJson.name,
      version: pluginJson.version,
      path: relative(repo, plugin) || ".",
      commit: sh("git", ["rev-parse", "HEAD"], plugin),
      // Run records and RESULTS.md are output, not input; they must not mark the tree dirty.
      dirty: sh("git", ["status", "--porcelain", "--", "skills", "evals", ".claude-plugin", "hooks", ":(exclude)evals/runs", ":(exclude)evals/RESULTS.md"], plugin) !== "",
    },
    config: { evalDir, caseGlob, runs: Number(runs), ablation, threshold: 1, maxCostUsd: Number(maxCost), concurrency: Number(arg(args, "--concurrency", "1")), allowTools: allowTools ?? null, scaffold: true, command: `claude ${evalArgs.join(" ").replaceAll(repo, ".")}` },
    environment: { os: process.platform, osRelease: release(), arch: arch(), node: process.version },
  };

  const started = Date.now();
  const r = harvest ? { status: 0 } : spawnSync("claude", evalArgs, { cwd: repo, env, stdio: "inherit", shell: process.platform === "win32" });
  const aggPath = join(rawDir, "aggregate-result.json");
  if (!existsSync(aggPath)) {
    console.error(`no aggregate-result.json (exit ${r.status})`);
    return r.status ?? 1;
  }
  const agg = JSON.parse(readFileSync(aggPath, "utf8")) as Aggregate;
  const lines: string[] = [];
  const texts: string[] = [];
  const caseFingerprints: Record<string, ReturnType<typeof fingerprints>> = {};
  const observedModels = new Set<string>();
  for (const c of agg.cases) {
    caseFingerprints[c.name] = fingerprints(plugin, c.name, evalDir);
    for (const [arm, armRuns] of Object.entries(c.arms)) {
      armRuns.forEach((run, i) => {
        const trace = run.tracePath && existsSync(run.tracePath) ? harvestTrace(readFileSync(run.tracePath, "utf8")) : null;
        trace?.models.forEach((m) => observedModels.add(m));
        lines.push(JSON.stringify({
          case: c.name, arm, run: i + 1, passed: run.passed && !run.error, score: run.score, error: run.error,
          graders: (run.graders ?? []).map((g) => ({ name: g.name, passed: g.passed, scored: g.scored !== false, votes: g.judgeVotes?.map((v) => (v ? 1 : 0)).join("") ?? null })),
          skills: trace?.skills ?? null, tools: trace?.tools ?? null, tokens: trace?.tokens ?? null, turns: trace?.turns ?? null,
          durationMs: trace?.durationMs ?? Math.round(run.durationSeconds * 1000), apiMs: trace?.apiMs ?? null,
          agentCostUsd: run.costUsd, judgeCostUsd: run.judgeCostUsd ?? 0, resultChars: trace?.resultChars ?? null,
        }));
        texts.push(JSON.stringify({ case: c.name, arm, run: i + 1, text: trace?.resultText ?? null }));
        // Remove the harvested sandbox (…/claude-eval-XXXX/out/trace.jsonl).
        const box = run.tracePath ? dirname(dirname(run.tracePath)) : "";
        if (box && basename(box).startsWith("claude-eval-") && resolve(box).startsWith(resolve(sandboxRoot))) rmSync(box, { recursive: true, force: true });
      });
    }
  }
  const out = join(recordRoot, runId);
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, "runs.jsonl"), lines.join("\n") + "\n");
  // Final replies stay with the raw output (not committed): they can quote case material at length.
  writeFileSync(join(rawDir, "texts.jsonl"), texts.join("\n") + "\n");
  writeFileSync(join(out, "manifest.json"), JSON.stringify({
    ...manifest,
    claudeCodeReported: agg.claudeVersion,
    modelsObserved: [...observedModels],
    // A harvested record has no start time or wall time of its own; the run id stamp is the start.
    harvested: Boolean(harvest),
    finishedAt: new Date().toISOString(),
    wallSeconds: Math.round((Date.now() - started) / 1000),
    costUsd: agg.costUsd,
    partial: agg.partial,
    partialReason: agg.partialReason ?? null,
    fingerprints: caseFingerprints,
  }, null, 2) + "\n");
  console.log(`recorded ${lines.length} runs to ${relative(repo, out)}`);
  return r.status ?? 1;
}

if (import.meta.main) process.exit(main());
