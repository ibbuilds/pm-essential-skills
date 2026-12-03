// Summarize recorded eval runs (evals/runs/<run-id>/{manifest.json,runs.jsonl}) into evals/RESULTS.md.
// Usage: node scripts/eval-summary.ts [evals/runs] [--out evals/RESULTS.md]
//
// A run counts only when its case, skill and skill-listing fingerprints match the current files,
// so results always describe the plugin as it is now. Runs against other plugin copies are ignored.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fingerprints } from "./eval-run.ts";
import { newcombe, wilson, type Tokens } from "./eval-stats.ts";

export type RunRecord = {
  case: string;
  arm: string;
  passed: boolean;
  error: string | null;
  graders: { name: string; passed: boolean; scored: boolean; votes: string | null }[];
  skills: string[] | null;
  tokens: Tokens | null;
  durationMs: number;
  agentCostUsd: number;
  judgeCostUsd: number;
};
export type Manifest = {
  runId: string;
  claudeCode: string;
  model: string;
  judgeModel: string;
  plugin: { version: string; path: string; commit: string; dirty: boolean };
  fingerprints: Record<string, { case: string; skill: string; listing: string }>;
};
export type Loaded = { manifest: Manifest; runs: RunRecord[] };

export type Kind = "positive" | "near-miss" | "behavior";
export function kind(caseName: string): Kind {
  if (caseName.includes("-behavior-")) return "behavior";
  return caseName.includes("-near-miss-") ? "near-miss" : "positive";
}
export const skillOf = (caseName: string) => caseName.replace(/-(trigger|behavior)-.*$/, "");

/**
 * Whether a run passed, or null when it measured nothing.
 * A trigger run cut off by the turn limit already shows whether the skill fired, so its grader verdict stands;
 * any other error in a trigger run is an infrastructure failure and is left out. A behavior run that errored
 * delivered no complete answer, so it fails.
 */
export function outcome(r: RunRecord): boolean | null {
  if (!r.error) return r.passed;
  if (/hit your .*limit|rate limit|overloaded|cannot list/i.test(r.error)) return null;
  if (kind(r.case) === "behavior") return false;
  if (!/maximum number of turns/.test(r.error)) return null;
  const scored = r.graders.filter((g) => g.scored);
  return scored.length > 0 && scored.every((g) => g.passed);
}

type Tally = { k: number; n: number };
const add = (t: Tally, ok: boolean) => {
  t.n++;
  if (ok) t.k++;
};
const pct = (x: number) => `${Math.round(x * 100)}%`;
export function rateCell(t: Tally): string {
  if (t.n === 0) return "–";
  const [lo, hi] = wilson(t.k, t.n);
  return `${t.k}/${t.n} (${pct(lo)}–${pct(hi)})`;
}
export function deltaCell(w: Tally, wo: Tally): string {
  if (w.n === 0 || wo.n === 0) return "–";
  const d = w.k / w.n - wo.k / wo.n;
  const [lo, hi] = newcombe(w.k, w.n, wo.k, wo.n);
  const sign = (x: number) => `${x > 0 ? "+" : ""}${Math.round(x * 100)}`;
  const mark = lo > 0 ? " ▲" : hi < 0 ? " ▼" : "";
  return `${sign(d)} pp [${sign(lo)}, ${sign(hi)}]${mark}`;
}

type Cell = { with: Tally; without: Tally; fired: Tally; tokens: number[]; ms: number[]; cost: number };
const emptyCell = (): Cell => ({ with: { k: 0, n: 0 }, without: { k: 0, n: 0 }, fired: { k: 0, n: 0 }, tokens: [], ms: [], cost: 0 });
const median = (xs: number[]) => {
  if (xs.length === 0) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};
const totalTokens = (t: Tokens) => t.input + t.cacheCreate + t.cacheRead + t.output;

/**
 * A documented listing change that leaves other skills' behavior runs valid: only the descriptions of `changed`
 * differ between `from` and `to`. Trigger runs never carry over, since routing depends on every description.
 */
export type Carry = { from: string; to: string; changed: string[]; note: string };

/** Pool every current run by case and model. */
export function pool(loaded: Loaded[], current: (caseName: string) => { case: string; skill: string; listing: string } | null, carry: Carry[] = []) {
  const cells = new Map<string, Cell>();
  const meta = { versions: new Set<string>(), commits: new Set<string>(), judges: new Set<string>(), stale: 0, excluded: 0, runs: 0, carried: 0 };
  for (const { manifest, runs } of loaded) {
    if (manifest.plugin.path !== ".") continue;
    for (const r of runs) {
      const fp = current(r.case);
      const rec = manifest.fingerprints[r.case];
      const carried = Boolean(fp && rec && fp.listing !== rec.listing && kind(r.case) === "behavior" &&
        carry.some((c) => c.from === rec.listing && c.to === fp.listing && !c.changed.includes(skillOf(r.case))));
      if (!fp || !rec || fp.case !== rec.case || fp.skill !== rec.skill || (fp.listing !== rec.listing && !carried)) {
        meta.stale++;
        continue;
      }
      const ok = outcome(r);
      if (ok === null) {
        meta.excluded++;
        continue;
      }
      meta.runs++;
      if (carried) meta.carried++;
      meta.versions.add(manifest.claudeCode.replace(/ \(Claude Code\)$/, ""));
      meta.commits.add(manifest.plugin.commit.slice(0, 7) + (manifest.plugin.dirty ? "+dirty" : ""));
      meta.judges.add(manifest.judgeModel);
      const key = `${r.case}\u0000${manifest.model}`;
      const cell = cells.get(key) ?? emptyCell();
      cells.set(key, cell);
      if (r.arm === "without") add(cell.without, ok);
      else {
        add(cell.with, ok);
        if (kind(r.case) === "behavior") add(cell.fired, (r.skills ?? []).some((s) => s.replace(/^pm-essential-skills:/, "") === skillOf(r.case)));
      }
      if (r.tokens) cell.tokens.push(totalTokens(r.tokens));
      cell.ms.push(r.durationMs);
      cell.cost += r.agentCostUsd + r.judgeCostUsd;
    }
  }
  return { cells, meta };
}

/** setOf names the trigger case set: "development" (tuned on), "unseen" or "blind" (never tuned on). */
export function markdown(pooled: ReturnType<typeof pool>, setOf: (caseName: string) => string = () => "development"): string {
  const { cells, meta } = pooled;
  const models = [...new Set([...cells.keys()].map((k) => k.split("\u0000")[1]!))].sort();
  const skills = [...new Set([...cells.keys()].map((k) => skillOf(k.split("\u0000")[0]!)))].sort();
  const sum = (filter: (c: string, m: string) => boolean) => {
    const out = emptyCell();
    for (const [key, cell] of cells) {
      const [c, m] = key.split("\u0000") as [string, string];
      if (!filter(c, m)) continue;
      for (const f of ["with", "without", "fired"] as const) {
        out[f].k += cell[f].k;
        out[f].n += cell[f].n;
      }
      out.tokens.push(...cell.tokens);
      out.ms.push(...cell.ms);
      out.cost += cell.cost;
    }
    return out;
  };
  const lines = [
    "# Eval results",
    "",
    "Generated by `npm run eval:summary` from the run records in [runs/](runs). Only runs whose case, skill and skill-listing fingerprints match the current files are counted. Intervals are 95% Wilson intervals; deltas use Newcombe's interval, and ▲/▼ marks a delta whose interval excludes zero. A run passes only when every scored grader passes.",
    "",
    `Claude Code ${[...meta.versions].sort().join(", ")}; plugin commits ${[...meta.commits].sort().join(", ")}; judge ${[...meta.judges].sort().join(", ")}. ${meta.runs} current runs counted, ${meta.stale} stale runs ignored, ${meta.excluded} runs left out for infrastructure errors.${meta.carried ? ` ${meta.carried} behavior run${meta.carried === 1 ? "" : "s"} carried over from an earlier skill listing in which only another skill's description differed (see evals/listing-carry.json).` : ""}`,
    "",
    "## By model",
    "",
    "| Model | Trigger recall | Near-miss silence | Behavior with skill | Without | Delta | Median tokens/run | Median s/run | Cost |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
  ];
  for (const m of models) {
    const pos = sum((c, mm) => mm === m && kind(c) === "positive");
    const neg = sum((c, mm) => mm === m && kind(c) === "near-miss");
    const beh = sum((c, mm) => mm === m && kind(c) === "behavior");
    const all = sum((_, mm) => mm === m);
    lines.push(`| ${m} | ${rateCell(pos.with)} | ${rateCell(neg.with)} | ${rateCell(beh.with)} | ${rateCell(beh.without)} | ${deltaCell(beh.with, beh.without)} | ${Math.round(median(all.tokens))} | ${Math.round(median(all.ms) / 1000)} | $${all.cost.toFixed(2)} |`);
  }
  const sets = [...new Set([...cells.keys()].map((k) => k.split("\u0000")[0]!).filter((c) => kind(c) !== "behavior").map(setOf))].sort();
  lines.push("", "## Trigger cases by set", "", "Development cases were used to write the descriptions; unseen cases were written before the 1.1 descriptions; blind cases were written by a model that never saw the descriptions and were run once, after the descriptions were frozen.", "", "| Model | Set | Recall | Near-miss silence |", "| --- | --- | --- | --- |");
  for (const m of models)
    for (const set of sets) {
      const pos = sum((c, mm) => mm === m && kind(c) === "positive" && setOf(c) === set);
      const neg = sum((c, mm) => mm === m && kind(c) === "near-miss" && setOf(c) === set);
      if (pos.with.n + neg.with.n === 0) continue;
      lines.push(`| ${m} | ${set} | ${rateCell(pos.with)} | ${rateCell(neg.with)} |`);
    }
  lines.push("", "## By skill", "", "| Skill | Model | Trigger recall | Near-miss silence | Fired in behavior runs | Behavior with | Without | Delta |", "| --- | --- | --- | --- | --- | --- | --- | --- |");
  for (const s of skills)
    for (const m of models) {
      const pos = sum((c, mm) => mm === m && skillOf(c) === s && kind(c) === "positive");
      const neg = sum((c, mm) => mm === m && skillOf(c) === s && kind(c) === "near-miss");
      const beh = sum((c, mm) => mm === m && skillOf(c) === s && kind(c) === "behavior");
      if (pos.with.n + neg.with.n + beh.with.n === 0) continue;
      lines.push(`| ${s} | ${m} | ${rateCell(pos.with)} | ${rateCell(neg.with)} | ${rateCell(beh.fired)} | ${rateCell(beh.with)} | ${rateCell(beh.without)} | ${deltaCell(beh.with, beh.without)} |`);
    }
  lines.push("", "## By case", "", "| Case | Model | With skill | Without | Delta | Median tokens | Median s | Cost |", "| --- | --- | --- | --- | --- | --- | --- | --- |");
  for (const key of [...cells.keys()].sort()) {
    const [c, m] = key.split("\u0000") as [string, string];
    const cell = cells.get(key)!;
    lines.push(`| ${c} | ${m} | ${rateCell(cell.with)} | ${rateCell(cell.without)} | ${deltaCell(cell.with, cell.without)} | ${Math.round(median(cell.tokens))} | ${Math.round(median(cell.ms) / 1000)} | $${cell.cost.toFixed(2)} |`);
  }
  const total = sum(() => true);
  lines.push("", `Total cost of counted runs: $${total.cost.toFixed(2)}.`);
  return lines.join("\n") + "\n";
}

export function load(dir: string): Loaded[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((d) => existsSync(join(dir, d, "manifest.json")))
    .map((d) => ({
      manifest: JSON.parse(readFileSync(join(dir, d, "manifest.json"), "utf8")) as Manifest,
      runs: readFileSync(join(dir, d, "runs.jsonl"), "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as RunRecord),
    }));
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const outIndex = args.indexOf("--out");
  const out = outIndex >= 0 ? args[outIndex + 1] : undefined;
  const dir = args.find((a, i) => !a.startsWith("--") && i !== outIndex + 1) ?? join("evals", "runs");
  const current = (c: string) => (existsSync(join("evals", c)) ? fingerprints(".", c) : null);
  const setOf = (c: string) => {
    const tags = existsSync(join("evals", c, "prompt.md")) ? (readFileSync(join("evals", c, "prompt.md"), "utf8").match(/^tags:\s*\[(.*)\]/m)?.[1] ?? "") : "";
    return tags.includes("blind") ? "blind" : tags.includes("unseen") ? "unseen" : "development";
  };
  const carryFile = join("evals", "listing-carry.json");
  const carry = existsSync(carryFile) ? (JSON.parse(readFileSync(carryFile, "utf8")) as Carry[]) : [];
  const text = markdown(pool(load(dir), current, carry), setOf);
  if (out) writeFileSync(out, text, "utf8");
  else process.stdout.write(text);
}
