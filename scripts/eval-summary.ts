// Summarize `claude plugin eval` runs into a Markdown table.
// Usage: node scripts/eval-summary.ts <dir-or-aggregate-result.json>... [--out evals/RESULTS.md]
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Run = { passed: boolean; costUsd: number; judgeCostUsd?: number; durationSeconds: number; error: string | null };
type Case = { name: string; arms: { with?: Run[]; without?: Run[] } };
type Aggregate = { startedAt: string; suite: { modelOverride?: string; ablation: string }; cases: Case[] };

export type Row = {
  case: string;
  model: string;
  withPass: string;
  withoutPass: string;
  delta: number | null;
  costUsd: number;
  secondsPerRun: number;
};

function rate(runs: Run[] | undefined): { text: string; value: number | null } {
  if (!runs || runs.length === 0) return { text: "–", value: null };
  const ok = runs.filter((r) => r.passed && !r.error).length;
  return { text: `${ok}/${runs.length}`, value: ok / runs.length };
}

export function rows(aggregate: Aggregate): Row[] {
  const model = aggregate.suite.modelOverride ?? "default";
  return aggregate.cases.map((c) => {
    const w = rate(c.arms.with);
    const wo = rate(c.arms.without);
    const all = [...(c.arms.with ?? []), ...(c.arms.without ?? [])];
    const cost = all.reduce((sum, r) => sum + r.costUsd + (r.judgeCostUsd ?? 0), 0);
    const seconds = all.length ? all.reduce((sum, r) => sum + r.durationSeconds, 0) / all.length : 0;
    return {
      case: c.name,
      model,
      withPass: w.text,
      withoutPass: wo.text,
      delta: w.value !== null && wo.value !== null ? w.value - wo.value : null,
      costUsd: cost,
      secondsPerRun: seconds,
    };
  });
}

export function markdown(all: Row[]): string {
  const sorted = [...all].sort((a, b) => a.case.localeCompare(b.case) || a.model.localeCompare(b.model));
  const lines = [
    "| Case | Model | With skill | Without | Delta | Cost | Time per run |",
    "| --- | --- | --- | --- | --- | --- | --- |",
    ...sorted.map((r) => {
      const delta = r.delta === null ? "–" : `${r.delta > 0 ? "+" : ""}${Math.round(r.delta * 100)} pp`;
      return `| ${r.case} | ${r.model} | ${r.withPass} | ${r.withoutPass} | ${delta} | $${r.costUsd.toFixed(2)} | ${Math.round(r.secondsPerRun)} s |`;
    }),
  ];
  const total = all.reduce((sum, r) => sum + r.costUsd, 0);
  lines.push("", `Total cost: $${total.toFixed(2)}.`);
  return lines.join("\n") + "\n";
}

function findAggregates(path: string): string[] {
  if (!existsSync(path)) return [];
  if (statSync(path).isFile()) return path.endsWith("aggregate-result.json") ? [path] : [];
  return readdirSync(path).flatMap((entry) => findAggregates(join(path, entry)));
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const outIndex = args.indexOf("--out");
  const out = outIndex >= 0 ? args[outIndex + 1] : undefined;
  const inputs = outIndex >= 0 ? args.filter((_, i) => i !== outIndex && i !== outIndex + 1) : args;
  // Latest result per case and model wins, so a re-run replaces an older one.
  const latest = new Map<string, { at: string; row: Row }>();
  for (const file of inputs.flatMap(findAggregates)) {
    const aggregate = JSON.parse(readFileSync(file, "utf8")) as Aggregate;
    for (const row of rows(aggregate)) {
      const key = `${row.case}\u0000${row.model}`;
      const seen = latest.get(key);
      if (!seen || seen.at < aggregate.startedAt) latest.set(key, { at: aggregate.startedAt, row });
    }
  }
  const text = markdown([...latest.values()].map((v) => v.row));
  if (out) writeFileSync(out, text, "utf8");
  else process.stdout.write(text);
}
