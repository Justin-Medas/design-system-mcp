import { readFileSync } from "node:fs";
import * as t from "@babel/types";
import { parse } from "@babel/parser";
import { expect, it } from "vitest";
import { loadData } from "../../src/data/load.js";
import { Pattern } from "../../src/data/schemas.js";
import { validate } from "../../src/validate/index.js";

const PATTERN_IDS = ["login", "account-overview", "trade-entry", "transaction-history", "dashboard"];
const TARGET_BYTES = 20000;

interface Example {
  name: string;
  imports: Array<{ key: string; text: string }>;
  body: string;
}

// Splits one pattern example into its import declarations and its body with the default export keyword removed.
function splitExample(code: string): Example {
  const program = parse(code, { sourceType: "module", plugins: ["jsx", "typescript"] }).program;
  const imports: Array<{ key: string; text: string }> = [];
  const cuts: Array<[number, number]> = [];
  let name = "";
  for (const stmt of program.body) {
    if (t.isImportDeclaration(stmt)) {
      imports.push({ key: importKey(stmt), text: code.slice(stmt.start ?? 0, stmt.end ?? 0) });
      cuts.push([stmt.start ?? 0, stmt.end ?? 0]);
    } else if (t.isExportDefaultDeclaration(stmt)) {
      const decl = stmt.declaration;
      if (t.isFunctionDeclaration(decl) && decl.id) name = decl.id.name;
      cuts.push([stmt.start ?? 0, decl.start ?? 0]);
    }
  }
  let body = "";
  let cursor = 0;
  for (const [start, end] of cuts) {
    body += code.slice(cursor, start);
    cursor = end;
  }
  body += code.slice(cursor);
  return { name, imports, body };
}

// The import source and kind, so duplicate imports from several examples can be merged.
function importKey(stmt: t.ImportDeclaration): string {
  return `${stmt.importKind === "type" ? "type" : "value"}|${stmt.source.value}`;
}

// One import line per source and kind, with the specifiers of every example combined.
function mergeImports(all: Example[]): string {
  const specifiers = new Map<string, Set<string>>();
  for (const example of all) {
    for (const imp of example.imports) {
      const set = specifiers.get(imp.key) ?? new Set<string>();
      const ast = parse(imp.text, { sourceType: "module", plugins: ["typescript"] }).program.body[0];
      if (!t.isImportDeclaration(ast)) throw new Error("expected an import declaration");
      for (const spec of ast.specifiers) set.add(specifierText(spec));
      specifiers.set(imp.key, set);
    }
  }
  const lines: string[] = [];
  for (const [key, set] of specifiers) {
    const source = key.slice(key.indexOf("|") + 1);
    const kind = key.startsWith("type|") ? "type " : "";
    const list = [...set].sort();
    const defaults = list.filter((s) => !s.startsWith("{") && !s.startsWith("*"));
    const named = list.filter((s) => s.startsWith("{"));
    const namespaces = list.filter((s) => s.startsWith("*"));
    for (const ns of namespaces) lines.push(`import ${kind}${ns} from "${source}";`);
    const parts: string[] = [...defaults];
    if (named.length > 0) parts.push(`{ ${named.map((s) => s.slice(2, -2)).join(", ")} }`);
    if (parts.length > 0) lines.push(`import ${kind}${parts.join(", ")} from "${source}";`);
  }
  return lines.join("\n");
}

// Text of one specifier: a default name, "* as X" or "{ name }" (each named import is wrapped, so it can be grouped).
function specifierText(spec: t.ImportDeclaration["specifiers"][number]): string {
  if (t.isImportDefaultSpecifier(spec)) return spec.local.name;
  if (t.isImportNamespaceSpecifier(spec)) return `* as ${spec.local.name}`;
  const imported = t.isIdentifier(spec.imported) ? spec.imported.name : spec.imported.value;
  const alias = spec.local.name === imported ? imported : `${imported} as ${spec.local.name}`;
  return `{ ${alias} }`;
}

// Builds the AC-VC-8 snippet: one merged import block, then each example's body wrapped in its own
// scope under a distinct name, so duplicate top-level names in different examples cannot clash.
function buildSnippet(examples: Example[]): string {
  const blocks: string[] = [];
  let size = 0;
  for (let round = 0; size < TARGET_BYTES; round += 1) {
    for (const [i, example] of examples.entries()) {
      const block = `const Example${round}_${i} = (() => {\n${example.body.trim()}\nreturn ${example.name};\n})();\n`;
      blocks.push(block);
      size += block.length;
    }
  }
  return `${mergeImports(examples)}\n\n${blocks.join("\n")}`;
}

it("AC-VC-8 a 20 KB snippet from the five pattern examples validates in under 2000 ms", () => {
  const data = loadData("data");
  const examples = PATTERN_IDS.map((id) => {
    const raw: unknown = JSON.parse(readFileSync(`data/patterns/${id}.json`, "utf8"));
    return splitExample(Pattern.parse(raw).exampleCode);
  });
  expect(examples.map((example) => example.name)).toEqual([
    "LoginPattern",
    "AccountOverviewPattern",
    "TradeEntryPattern",
    "TransactionHistoryPattern",
    "DashboardPattern",
  ]);
  const snippet = buildSnippet(examples);
  for (const example of examples) expect(snippet).toContain(`function ${example.name}() {`);
  expect(snippet.length).toBeGreaterThanOrEqual(TARGET_BYTES);
  expect(snippet.length).toBeLessThan(TARGET_BYTES + 10000);

  const start = performance.now();
  const result = validate(snippet, data);
  const elapsed = performance.now() - start;

  expect(result.issues.filter((issue) => issue.rule === "parse-error")).toEqual([]);
  expect(elapsed).toBeLessThan(2000);
});
