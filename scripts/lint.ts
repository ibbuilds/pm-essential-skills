// Check skills and eval cases against this pack's skill standard.
//
// Usage: node scripts/lint.ts [REPO_ROOT]
//
// Prints one line per problem and exits 1 when any problem is found.
// Model-backed behavior is not checked here; that is what `claude plugin eval` is for.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join, relative, resolve, sep } from "node:path";
import { parseYaml, YamlError } from "./yaml-subset.ts";

const MAX_DESCRIPTION_CHARS = 500;
const MAX_SKILL_BYTES = 20_000;
const DEFAULT_WORD_BUDGET = 500;
const WORD_BUDGETS: Record<string, number> = { discipline: 1500 };
const SKILL_TYPES = new Set(["technique", "discipline", "collaborative", "reference"]);
const GRADER_TYPES = new Set(["regex", "tool_used", "tool_order", "file_exists", "llm", "baseline"]);
const NESTED_MARKDOWN_DIRS = new Set(["assets"]);
const EVAL_SKIP_DIRS = new Set(["results", "mocks", "runs"]);

const NAME_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+){0,2}$/;
const AT_LINK_PATTERN = /(?<![\w`/])@(?:\.{1,2}\/)?[\w.-]+(?:\/[\w.-]+)*\.md\b/g;
const LINK_PATTERN = /\]\(([^)\s]+)\)/g;
const URL_SCHEME_PATTERN = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;

type Fields = Record<string, unknown>;

function readText(path: string): string {
  return readFileSync(path, "utf8").replace(/\r\n/g, "\n");
}

function isDir(path: string): boolean {
  try {
    return statSync(path).isDirectory();
  } catch {
    return false;
  }
}

function isFile(path: string): boolean {
  try {
    return statSync(path).isFile();
  } catch {
    return false;
  }
}

function sortedEntries(dir: string): string[] {
  return readdirSync(dir).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

// Every markdown file under dir, as paths relative to dir split into parts.
function markdownFiles(dir: string, prefix: string[] = []): string[][] {
  const found: string[][] = [];
  for (const entry of sortedEntries(join(dir, ...prefix))) {
    const parts = [...prefix, entry];
    const full = join(dir, ...parts);
    if (isDir(full)) found.push(...markdownFiles(dir, parts));
    else if (entry.endsWith(".md")) found.push(parts);
  }
  return found;
}

function isMapping(value: unknown): value is Fields {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function describe(value: unknown): string {
  if (value === true) return "True";
  if (value === false) return "False";
  if (value === null || value === undefined) return "None";
  return String(value);
}

/** Return [frontmatter, body]. Throw Error when the fence is missing. */
export function splitFrontmatter(text: string): [string, string] {
  const lines = text.split("\n");
  if (lines[0]!.trim() !== "---") throw new Error("missing YAML frontmatter: the file must start with '---'");
  for (let index = 1; index < lines.length; index += 1) {
    if (lines[index]!.trim() === "---") return [lines.slice(1, index).join("\n"), lines.slice(index + 1).join("\n")];
  }
  throw new Error("unterminated YAML frontmatter: no closing '---'");
}

/** Return [fields, raw frontmatter, body]. Throw Error on bad YAML. */
export function parseFrontmatter(text: string): [Fields, string, string] {
  const [raw, body] = splitFrontmatter(text);
  let fields: unknown;
  try {
    fields = parseYaml(raw);
  } catch (error) {
    if (!(error instanceof YamlError)) throw error;
    throw new Error(`frontmatter is not valid YAML (frontmatter line ${error.line}); quote values that contain ': '`);
  }
  if (!isMapping(fields)) throw new Error("frontmatter must be a YAML mapping");
  return [fields, raw, body];
}

export function descriptionIsOneLine(rawFrontmatter: string): boolean {
  const lines = rawFrontmatter.split("\n");
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]!;
    if (!line.startsWith("description:")) continue;
    const value = line.slice("description:".length).trim();
    if (!value || "|>".includes(value[0]!)) return false;
    const following = lines[index + 1] ?? "";
    return !/^\s/.test(following.slice(0, 1));
  }
  return true;
}

function readPluginName(root: string): string | null {
  const manifest = join(root, ".claude-plugin", "plugin.json");
  if (!isFile(manifest)) return null;
  try {
    const name = (JSON.parse(readText(manifest)) as { name?: unknown } | null)?.name;
    return typeof name === "string" && name ? name : null;
  } catch {
    return null;
  }
}

export function lintSkill(skillDir: string, evalCaseNames: Set<string>, pluginName: string | null = null): string[] {
  const problems: string[] = [];
  const name = basename(skillDir);
  const skillFile = join(skillDir, "SKILL.md");
  const report = (message: string): void => {
    problems.push(`skills/${name}: ${message}`);
  };

  if (!NAME_PATTERN.test(name)) report("folder name must be lowercase kebab-case with at most three words");
  if (pluginName && (name === pluginName || name.startsWith(`${pluginName}-`))) {
    report("folder name must not repeat the plugin name; plugin namespacing handles collisions");
  }
  if (!isFile(skillFile)) {
    report("missing SKILL.md");
    return problems;
  }

  const size = statSync(skillFile).size;
  if (size > MAX_SKILL_BYTES) report(`SKILL.md is ${size} bytes; the hard cap is ${MAX_SKILL_BYTES}`);

  let fields: Fields;
  let raw: string;
  let body: string;
  try {
    [fields, raw, body] = parseFrontmatter(readText(skillFile));
  } catch (error) {
    report((error as Error).message);
    return problems;
  }

  const declaredName = fields["name"];
  if (declaredName !== undefined && declaredName !== null && declaredName !== name) {
    report(`frontmatter name '${describe(declaredName)}' must match the folder name`);
  }

  const modelInvoked = fields["disable-model-invocation"] !== true;
  const description = fields["description"];
  if (typeof description !== "string" || !description.trim()) {
    report("description is required");
  } else {
    if (!descriptionIsOneLine(raw)) report("description must be written on a single line");
    const length = [...description].length;
    if (length > MAX_DESCRIPTION_CHARS) report(`description is ${length} characters; the limit is ${MAX_DESCRIPTION_CHARS}`);
    // Measured on Haiku 5.5: telling the model to call the skill instead of answering directly lifted recall on
    // unseen prompts from 22% to 71% with no new false positives; a list of trigger phrases alone did not.
    if (modelInvoked && !/call it before \w+, instead of \w+ directly, when/i.test(description)) {
      report("model-invoked description must say 'Call it before replying, instead of answering directly, when' followed by the situation and the phrases users type");
    }
  }

  const metadata = fields["metadata"] || {};
  const skillType = isMapping(metadata) ? metadata["type"] : null;
  if (skillType !== null && skillType !== undefined && !(typeof skillType === "string" && SKILL_TYPES.has(skillType))) {
    report(`metadata.type '${describe(skillType)}' must be one of: ${[...SKILL_TYPES].sort().join(", ")}`);
  }
  const budget = (typeof skillType === "string" ? WORD_BUDGETS[skillType] : undefined) ?? DEFAULT_WORD_BUDGET;
  const words = body.split(/\s+/).filter(Boolean).length;
  if (words > budget) report(`body is ${words} words; the budget for this skill type is ${budget}`);

  for (const match of body.matchAll(AT_LINK_PATTERN)) {
    report(`'${match[0]}' force-loads a file; link it from the step that needs it instead`);
  }

  const skillRoot = resolve(skillDir);
  for (const match of body.matchAll(LINK_PATTERN)) {
    const target = match[1]!;
    if (target.startsWith("#") || URL_SCHEME_PATTERN.test(target)) continue;
    const resolved = resolve(skillDir, target.split("#", 1)[0]!);
    const rel = relative(skillRoot, resolved);
    if (rel === ".." || rel.startsWith(`..${sep}`) || resolve(skillRoot, rel) !== resolved) {
      report(`link '${target}' leaves the skill folder; skills must not link across folders`);
    } else if (!existsSync(resolved)) {
      report(`link '${target}' points to a missing file`);
    }
  }

  for (const parts of markdownFiles(skillDir)) {
    if (parts.length > 1 && !NESTED_MARKDOWN_DIRS.has(parts[0]!)) {
      report(`'${parts.join("/")}' is nested; keep reference files one level deep`);
    }
  }

  if (modelInvoked && ![...evalCaseNames].some((caseName) => caseName.startsWith(`${name}-trigger-`))) {
    report(`model-invoked skill needs at least one eval case named '${name}-trigger-<kind>-<n>'`);
  }

  return problems;
}

export function lintEvalCase(caseDir: string): string[] {
  const problems: string[] = [];
  const caseName = basename(caseDir);
  const report = (message: string): void => {
    problems.push(`evals/${caseName}: ${message}`);
  };

  const prompt = join(caseDir, "prompt.md");
  const hasCaseYaml = isFile(join(caseDir, "case.yaml"));
  if (!isFile(prompt) && !hasCaseYaml) {
    report("needs prompt.md or case.yaml");
  } else if (isFile(prompt)) {
    try {
      const [, , body] = parseFrontmatter(readText(prompt));
      if (!body.trim()) report("prompt.md has no prompt text");
    } catch (error) {
      report(`prompt.md: ${(error as Error).message}`);
    }
  }

  if (hasCaseYaml) {
    let caseFields: unknown;
    try {
      caseFields = parseYaml(readText(join(caseDir, "case.yaml")));
    } catch (error) {
      if (!(error instanceof YamlError)) throw error;
      caseFields = null;
      report("case.yaml is not valid YAML");
    }
    if (isMapping(caseFields) && caseFields["name"] !== caseName) {
      report(`case.yaml name '${describe(caseFields["name"])}' must match the folder name, or --case filters skip it`);
    }
  }

  const gradersDir = join(caseDir, "graders");
  const graders = isDir(gradersDir) ? sortedEntries(gradersDir).filter((file) => file.endsWith(".md") && isFile(join(gradersDir, file))) : [];
  if (graders.length === 0 && !hasCaseYaml) report("needs at least one grader in graders/");
  for (const grader of graders) {
    let fields: Fields;
    try {
      [fields] = parseFrontmatter(readText(join(gradersDir, grader)));
    } catch (error) {
      report(`graders/${grader}: ${(error as Error).message}`);
      continue;
    }
    const graderType = fields["type"];
    if (typeof graderType !== "string" || !GRADER_TYPES.has(graderType)) {
      report(`graders/${grader}: type must be one of: ${[...GRADER_TYPES].sort().join(", ")}`);
    }
    const pattern = fields["pattern"];
    if (typeof pattern === "string" && /^\(\?[a-z]+\)/.test(pattern)) {
      report(`graders/${grader}: the eval runner uses JavaScript regex, which rejects inline flags like '(?i)'`);
    }
  }
  return problems;
}

/** Return [problems, skill count, eval case count]. */
export function lintRepo(root: string): [string[], number, number] {
  const problems: string[] = [];
  const evalsDir = join(root, "evals");
  const caseDirs = isDir(evalsDir)
    ? sortedEntries(evalsDir).filter((entry) => isDir(join(evalsDir, entry)) && !EVAL_SKIP_DIRS.has(entry) && !entry.startsWith("."))
    : [];
  for (const entry of caseDirs) problems.push(...lintEvalCase(join(evalsDir, entry)));

  const skillsDir = join(root, "skills");
  const skillDirs = isDir(skillsDir) ? sortedEntries(skillsDir).filter((entry) => isDir(join(skillsDir, entry))) : [];
  const caseNames = new Set(caseDirs);
  const pluginName = readPluginName(root);
  for (const entry of skillDirs) problems.push(...lintSkill(join(skillsDir, entry), caseNames, pluginName));
  return [problems, skillDirs.length, caseDirs.length];
}

function main(argv: string[]): number {
  const root = argv[0] ?? resolve(import.meta.dirname, "..");
  const [problems, skills, cases] = lintRepo(root);
  for (const problem of problems) console.log(problem);
  console.log(`${skills} skills, ${cases} eval cases, ${problems.length} problems`);
  return problems.length ? 1 : 0;
}

if (import.meta.main) process.exitCode = main(process.argv.slice(2));
