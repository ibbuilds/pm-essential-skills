// Statistics and trace harvesting for eval runs.

const Z = 1.959964; // two-sided 95%

/** Wilson score interval for k successes in n trials. */
export function wilson(k: number, n: number): [number, number] {
  if (n === 0) return [0, 1];
  const p = k / n;
  const z2 = Z * Z;
  const center = (p + z2 / (2 * n)) / (1 + z2 / n);
  const half = (Z * Math.sqrt((p * (1 - p)) / n + z2 / (4 * n * n))) / (1 + z2 / n);
  return [Math.max(0, center - half), Math.min(1, center + half)];
}

/** Newcombe (method 10) interval for p1 - p2 from two independent Wilson intervals. */
export function newcombe(k1: number, n1: number, k2: number, n2: number): [number, number] {
  const p1 = k1 / n1;
  const p2 = k2 / n2;
  const [l1, u1] = wilson(k1, n1);
  const [l2, u2] = wilson(k2, n2);
  const d = p1 - p2;
  return [d - Math.sqrt((p1 - l1) ** 2 + (u2 - p2) ** 2), d + Math.sqrt((u1 - p1) ** 2 + (p2 - l2) ** 2)];
}

export type Tokens = { input: number; cacheCreate: number; cacheRead: number; output: number; thinking: number };

export type Harvest = {
  tokens: Tokens | null;
  durationMs: number | null;
  apiMs: number | null;
  turns: number | null;
  costUsd: number | null;
  skills: string[];
  tools: string[];
  models: string[];
  claudeCodeVersion: string | null;
  resultChars: number | null;
  resultText: string | null;
};

type Line = Record<string, any>;

/** Pull usage, latency, tool calls and model ids out of a stream-json trace. */
export function harvestTrace(text: string): Harvest {
  const h: Harvest = { tokens: null, durationMs: null, apiMs: null, turns: null, costUsd: null, skills: [], tools: [], models: [], claudeCodeVersion: null, resultChars: null, resultText: null };
  const models = new Set<string>();
  for (const raw of text.split("\n")) {
    let e: Line;
    try {
      e = JSON.parse(raw);
    } catch {
      continue;
    }
    if (e.type === "system" && e.subtype === "init") {
      if (typeof e.model === "string") models.add(e.model);
      if (typeof e.claude_code_version === "string") h.claudeCodeVersion = e.claude_code_version;
    } else if (e.type === "assistant" && Array.isArray(e.message?.content)) {
      for (const block of e.message.content) {
        if (block?.type !== "tool_use") continue;
        h.tools.push(block.name);
        if (block.name === "Skill" && typeof block.input?.skill === "string") h.skills.push(block.input.skill);
      }
    } else if (e.type === "result") {
      const u = e.usage ?? {};
      h.tokens = {
        input: u.input_tokens ?? 0,
        cacheCreate: u.cache_creation_input_tokens ?? 0,
        cacheRead: u.cache_read_input_tokens ?? 0,
        output: u.output_tokens ?? 0,
        thinking: u.output_tokens_details?.thinking_tokens ?? 0,
      };
      h.durationMs = e.duration_ms ?? null;
      h.apiMs = e.duration_api_ms ?? null;
      h.turns = e.num_turns ?? null;
      h.costUsd = e.total_cost_usd ?? null;
      h.resultText = typeof e.result === "string" ? e.result : null;
      h.resultChars = h.resultText?.length ?? null;
      for (const m of Object.keys(e.modelUsage ?? {})) models.add(m);
    }
  }
  h.models = [...models];
  return h;
}
