import assert from "node:assert/strict";
import { test } from "node:test";
import { parseYaml, YamlError } from "../scripts/yaml-subset.ts";

test("scalars resolve to their YAML types", () => {
  assert.deepEqual(parseYaml("a: true\nb: 12\nc: ~\nd: text\ne:\nf: 1.5\n"), { a: true, b: 12, c: null, d: "text", e: null, f: 1.5 });
});

test("quoted strings keep their content", () => {
  assert.deepEqual(parseYaml("a: 'it''s'\nb: \"say \\\"hi\\\"\\n\"\nc: 'x: y'\nd: \"1.1\"\n"), { a: "it's", b: 'say "hi"\n', c: "x: y", d: "1.1" });
});

test("inline lists and maps", () => {
  assert.deepEqual(parseYaml("tools: [Read, 'Glob', \"Grep\"]\nfocus: { source: file, path: HANDOFF.md }\nempty: []\n"), {
    tools: ["Read", "Glob", "Grep"],
    focus: { source: "file", path: "HANDOFF.md" },
    empty: [],
  });
});

test("nested maps, block lists and comments", () => {
  assert.deepEqual(parseYaml("# top\nmetadata:\n  # note\n  type: technique\ntags:\n  - a\n  - b # trailing\nlast: 1\n"), {
    metadata: { type: "technique" },
    tags: ["a", "b"],
    last: 1,
  });
});

test("plain scalars continue on indented lines and block scalars collect their text", () => {
  assert.deepEqual(parseYaml("a: one\n  two\nb: >\n  three\n  four\nc: |\n  five\n  six\n"), { a: "one two", b: "three four", c: "five\nsix" });
});

test("an empty document is an empty mapping", () => {
  assert.deepEqual(parseYaml(""), {});
  assert.deepEqual(parseYaml("# only a comment\n"), {});
});

test("an unquoted ': ' in a value is an error with its line", () => {
  assert.throws(
    () => parseYaml("a: ok\nb: Use when: the user"),
    (error: unknown) => error instanceof YamlError && error.line === 2,
  );
});

test("unterminated quotes and tabs are errors", () => {
  assert.throws(() => parseYaml("a: 'open\nb: 1"), YamlError);
  assert.throws(() => parseYaml("a:\n\tb: 1"), YamlError);
});
