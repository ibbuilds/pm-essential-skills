// Parser for the small YAML subset that SKILL.md frontmatter, prompt.md, grader and case.yaml files use.
// Supported: `key: value` mappings, one or more levels of nested mappings, block lists (`- item`),
// plain / 'single' / "double" quoted scalars (including '' escapes), inline [a, b] and { k: v } collections,
// `|` and `>` block scalars, multi-line plain and quoted scalars, and # comments.
// Anchors, tags and complex keys are not supported. Syntax PyYAML rejects, such as an unquoted ': '
// inside a value, throws a YamlError.

export class YamlError extends Error {
  readonly line: number;
  constructor(message: string, line: number) {
    super(message);
    this.name = "YamlError";
    this.line = line;
  }
}

const NULLS = new Set(["", "~", "null", "Null", "NULL"]);
const TRUES = new Set(["true", "True", "TRUE", "yes", "Yes", "YES", "on", "On", "ON"]);
const FALSES = new Set(["false", "False", "FALSE", "no", "No", "NO", "off", "Off", "OFF"]);

function resolvePlain(text: string): unknown {
  if (NULLS.has(text)) return null;
  if (TRUES.has(text)) return true;
  if (FALSES.has(text)) return false;
  if (/^[-+]?\d+$/.test(text)) return Number(text);
  if (/^[-+]?(?:\d+\.\d*|\.\d+)(?:[eE][-+]?\d+)?$/.test(text)) return Number(text);
  return text;
}

type Reader = { lines: string[]; pos: number };

function indentOf(line: string, lineNo: number): number {
  const match = /^[ \t]*/.exec(line)![0];
  if (match.includes("\t")) throw new YamlError("found a tab character in indentation", lineNo);
  return match.length;
}

function isBlank(line: string): boolean {
  const trimmed = line.trim();
  return trimmed === "" || trimmed.startsWith("#");
}

function skipBlank(reader: Reader): void {
  while (reader.pos < reader.lines.length && isBlank(reader.lines[reader.pos]!)) reader.pos += 1;
}

// Removes a trailing ` # comment` from text that holds no quotes.
function stripComment(text: string): string {
  const index = text.search(/(?:^|\s)#/);
  return (index === -1 ? text : text.slice(0, index)).trimEnd();
}

// Reads a quoted scalar that starts at text[0]; returns the value and the text after the closing quote.
function readQuoted(text: string, lineNo: number): { value: string; rest: string } | null {
  const quote = text[0]!;
  let value = "";
  let i = 1;
  while (i < text.length) {
    const char = text[i]!;
    if (quote === "'") {
      if (char === "'") {
        if (text[i + 1] === "'") {
          value += "'";
          i += 2;
          continue;
        }
        return { value, rest: text.slice(i + 1) };
      }
      value += char;
      i += 1;
    } else {
      if (char === '"') return { value, rest: text.slice(i + 1) };
      if (char === "\\") {
        const next = text[i + 1];
        if (next === undefined) return null;
        const simple: Record<string, string> = { n: "\n", t: "\t", r: "\r", "0": "\0", '"': '"', "\\": "\\", "/": "/", " ": " " };
        if (next in simple) {
          value += simple[next];
          i += 2;
        } else if (next === "u" && /^[0-9a-fA-F]{4}$/.test(text.slice(i + 2, i + 6))) {
          value += String.fromCharCode(parseInt(text.slice(i + 2, i + 6), 16));
          i += 6;
        } else {
          throw new YamlError(`found unknown escape character '${next}'`, lineNo);
        }
        continue;
      }
      value += char;
      i += 1;
    }
  }
  return null;
}

function checkRest(rest: string, lineNo: number): void {
  const trimmed = rest.trim();
  if (trimmed !== "" && !trimmed.startsWith("#")) throw new YamlError("unexpected text after a quoted value", lineNo);
}

// Parses an inline [a, b] or { k: v } collection from the start of text.
function parseFlow(text: string, lineNo: number): unknown {
  let pos = 0;
  const skip = (): void => {
    while (pos < text.length && /\s/.test(text[pos]!)) pos += 1;
  };
  const scalar = (stops: string): unknown => {
    skip();
    const char = text[pos];
    if (char === '"' || char === "'") {
      const quoted = readQuoted(text.slice(pos), lineNo);
      if (!quoted) throw new YamlError("unterminated quoted value", lineNo);
      pos = text.length - quoted.rest.length;
      return quoted.value;
    }
    const start = pos;
    while (pos < text.length && !stops.includes(text[pos]!)) {
      if (text[pos] === ":" && stops.includes(":") && (pos + 1 >= text.length || /[\s,\]}]/.test(text[pos + 1]!))) break;
      pos += 1;
    }
    return resolvePlain(text.slice(start, pos).trim());
  };
  const value = (): unknown => {
    skip();
    if (text[pos] === "[") {
      pos += 1;
      const list: unknown[] = [];
      for (;;) {
        skip();
        if (pos >= text.length) throw new YamlError("unterminated flow sequence", lineNo);
        if (text[pos] === "]") {
          pos += 1;
          return list;
        }
        list.push(value());
        skip();
        if (text[pos] === ",") pos += 1;
        else if (text[pos] !== "]") throw new YamlError("expected ',' or ']' in a flow sequence", lineNo);
      }
    }
    if (text[pos] === "{") {
      pos += 1;
      const map: Record<string, unknown> = {};
      for (;;) {
        skip();
        if (pos >= text.length) throw new YamlError("unterminated flow mapping", lineNo);
        if (text[pos] === "}") {
          pos += 1;
          return map;
        }
        const key = String(scalar(",:}"));
        skip();
        if (text[pos] === ":") {
          pos += 1;
          map[key] = value();
        } else {
          map[key] = null;
        }
        skip();
        if (text[pos] === ",") pos += 1;
        else if (text[pos] !== "}") throw new YamlError("expected ',' or '}' in a flow mapping", lineNo);
      }
    }
    return scalar(",]}");
  };
  const result = value();
  skip();
  if (pos < text.length && text[pos] !== "#") throw new YamlError("unexpected text after a flow collection", lineNo);
  return result;
}

function bracketsBalanced(text: string): boolean {
  let depth = 0;
  let quote = "";
  for (const char of text) {
    if (quote) {
      if (char === quote) quote = "";
    } else if (char === '"' || char === "'") quote = char;
    else if (char === "[" || char === "{") depth += 1;
    else if (char === "]" || char === "}") depth -= 1;
  }
  return depth <= 0 && !quote;
}

// Finds `key:` at the start of text. Returns null when the text is not a mapping entry.
function splitKey(text: string, lineNo: number): { key: string; rest: string } | null {
  if (text[0] === '"' || text[0] === "'") {
    const quoted = readQuoted(text, lineNo);
    if (!quoted) return null;
    const after = quoted.rest.trimStart();
    if (!after.startsWith(":")) return null;
    return { key: quoted.value, rest: after.slice(1) };
  }
  const match = /^(.*?):(?:\s+(.*))?$/.exec(text);
  if (!match || match[1]!.includes(" #")) return null;
  return { key: match[1]!.trim(), rest: match[2] ?? "" };
}

function parseValue(reader: Reader, rest: string, parentIndent: number, lineNo: number): unknown {
  let text = rest.trim();
  if (text === "" || text.startsWith("#")) {
    const save = reader.pos;
    skipBlank(reader);
    if (reader.pos < reader.lines.length) {
      const line = reader.lines[reader.pos]!;
      const indent = indentOf(line, reader.pos + 1);
      const isItem = /^-(\s|$)/.test(line.slice(indent));
      if (indent > parentIndent || (isItem && indent === parentIndent)) {
        return isItem ? parseSequence(reader, indent) : parseMapping(reader, indent);
      }
    }
    reader.pos = save;
    return null;
  }
  if (text[0] === "|" || text[0] === ">") {
    const folded = text[0] === ">";
    const collected: string[] = [];
    while (reader.pos < reader.lines.length) {
      const line = reader.lines[reader.pos]!;
      if (line.trim() !== "" && indentOf(line, reader.pos + 1) <= parentIndent) break;
      collected.push(line.trim());
      reader.pos += 1;
    }
    while (collected.length && collected[collected.length - 1] === "") collected.pop();
    return collected.join(folded ? " " : "\n");
  }
  if (text[0] === '"' || text[0] === "'") {
    for (;;) {
      const quoted = readQuoted(text, lineNo);
      if (quoted) {
        checkRest(quoted.rest, lineNo);
        return quoted.value;
      }
      if (reader.pos >= reader.lines.length) throw new YamlError("found unexpected end of stream inside a quoted value", reader.lines.length);
      text += ` ${reader.lines[reader.pos]!.trim()}`;
      reader.pos += 1;
    }
  }
  if (text[0] === "[" || text[0] === "{") {
    while (!bracketsBalanced(text) && reader.pos < reader.lines.length) {
      text += ` ${reader.lines[reader.pos]!.trim()}`;
      reader.pos += 1;
    }
    return parseFlow(text, lineNo);
  }
  // Plain scalar, possibly continued on more-indented lines.
  const parts = [stripComment(text)];
  const partLines = [lineNo];
  if (!text.includes(" #")) {
    while (reader.pos < reader.lines.length) {
      const line = reader.lines[reader.pos]!;
      if (isBlank(line)) {
        if (line.trim() === "") {
          reader.pos += 1;
          continue;
        }
        break;
      }
      if (indentOf(line, reader.pos + 1) <= parentIndent) break;
      parts.push(stripComment(line.trim()));
      partLines.push(reader.pos + 1);
      reader.pos += 1;
    }
  }
  for (const [index, part] of parts.entries()) {
    if (/:(\s|$)/.test(part)) throw new YamlError("mapping values are not allowed here", partLines[index]!);
  }
  const first = parts[0]!;
  if (/^[@`%]/.test(first) || /^-(\s|$)/.test(first)) throw new YamlError(`found character '${first[0]}' that cannot start a plain value`, lineNo);
  return resolvePlain(parts.join(" "));
}

function parseSequence(reader: Reader, indent: number): unknown[] {
  const list: unknown[] = [];
  for (;;) {
    skipBlank(reader);
    if (reader.pos >= reader.lines.length) break;
    const line = reader.lines[reader.pos]!;
    const lineNo = reader.pos + 1;
    const lineIndent = indentOf(line, lineNo);
    if (lineIndent < indent) break;
    const body = line.slice(lineIndent);
    if (lineIndent > indent || !/^-(\s|$)/.test(body)) throw new YamlError("bad indentation of a sequence entry", lineNo);
    reader.pos += 1;
    list.push(parseValue(reader, body.slice(1), indent, lineNo));
  }
  return list;
}

function parseMapping(reader: Reader, indent: number): Record<string, unknown> {
  const map: Record<string, unknown> = {};
  for (;;) {
    skipBlank(reader);
    if (reader.pos >= reader.lines.length) break;
    const line = reader.lines[reader.pos]!;
    const lineNo = reader.pos + 1;
    const lineIndent = indentOf(line, lineNo);
    if (lineIndent < indent) break;
    if (lineIndent > indent) throw new YamlError("bad indentation of a mapping entry", lineNo);
    const entry = splitKey(line.slice(lineIndent), lineNo);
    if (!entry) throw new YamlError("could not find expected ':'", lineNo);
    reader.pos += 1;
    map[entry.key] = parseValue(reader, entry.rest, indent, lineNo);
  }
  return map;
}

/** Parses a YAML document in the supported subset. Returns {} for an empty document. */
export function parseYaml(text: string): unknown {
  const reader: Reader = { lines: text.replace(/\r\n/g, "\n").split("\n"), pos: 0 };
  skipBlank(reader);
  if (reader.pos >= reader.lines.length) return {};
  const line = reader.lines[reader.pos]!;
  const indent = indentOf(line, reader.pos + 1);
  const body = line.slice(indent);
  let result: unknown;
  if (/^-(\s|$)/.test(body)) result = parseSequence(reader, indent);
  else if (splitKey(body, reader.pos + 1)) result = parseMapping(reader, indent);
  else {
    reader.pos += 1;
    result = parseValue(reader, body, indent - 1, reader.pos);
  }
  skipBlank(reader);
  if (reader.pos < reader.lines.length) throw new YamlError("unexpected content after the document", reader.pos + 1);
  return result;
}
