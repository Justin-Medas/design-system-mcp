import { describe, it, expect } from "vitest";
import {
  ComponentsFile,
  TokensFile,
  CurationFile,
  TokenUsageFile,
} from "../../../src/data/schemas.js";

const prop = (over: object = {}) => ({
  name: "color",
  type: "string",
  required: false,
  description: "The color.",
  ...over,
});
const component = (over: object = {}) => ({
  name: "Button",
  import: "import Button from '@mui/material/Button';",
  category: "inputs",
  summary: "Triggers an action or navigation.",
  keywords: ["action"],
  docsUrl: null,
  inheritsFrom: null,
  props: [prop()],
  domAttributeSets: [],
  slots: [],
  a11yNotes: ["Use a visible text label."],
  examples: [{ title: "Primary", code: "<Button />" }],
  ...over,
});
const file = (over: object = {}) => ({
  $schema: "../schemas/components.schema.json",
  meta: { muiVersion: "9.6.0", generatorVersion: 1, componentCount: 1 },
  exports: ["Button", "Card"],
  domAttributeSets: { AriaAttributes: ["aria-label"] },
  components: [component()],
  ...over,
});
const ok = (v: unknown) => ComponentsFile.safeParse(v).success;
const withComp = (over: object) => file({ components: [component(over)] });

describe("components schema", () => {
  it("FR-005-1 accepts a valid file", () => {
    expect(ok(file())).toBe(true);
  });
  it("FR-005-1 top-level domAttributeSets keys sorted", () => {
    expect(ok(file({ domAttributeSets: { A: ["x"], B: ["x"] } }))).toBe(true);
    expect(ok(file({ domAttributeSets: { B: ["x"], A: ["x"] } }))).toBe(false);
  });
  it("FR-005-1 rejects a bad name", () => {
    expect(ok(withComp({ name: "button" }))).toBe(false);
  });
  it("FR-005-1 rejects a wrong import line", () => {
    expect(ok(withComp({ import: "import Button from '@mui/material';" }))).toBe(false);
  });
  it("FR-005-1 summary length and final period", () => {
    expect(ok(withComp({ summary: "Too short." }))).toBe(false);
    expect(ok(withComp({ summary: "a".repeat(200) + "." }))).toBe(false);
    expect(ok(withComp({ summary: "No final period here at all" }))).toBe(false);
    expect(ok(withComp({ summary: "a".repeat(19) + "." }))).toBe(true);
    expect(ok(withComp({ summary: "a".repeat(199) + "." }))).toBe(true);
  });
  it("FR-005-1 keyword pattern and count", () => {
    expect(ok(withComp({ keywords: ["Bad"] }))).toBe(false);
    expect(ok(withComp({ keywords: ["-bad"] }))).toBe(false);
    expect(ok(withComp({ keywords: ["a".repeat(31)] }))).toBe(false);
    expect(ok(withComp({ keywords: ["a".repeat(30)] }))).toBe(true);
    expect(ok(withComp({ keywords: ["a", "a"] }))).toBe(false);
    const many = Array.from({ length: 16 }, (_, i) => `k${i}`);
    expect(ok(withComp({ keywords: many }))).toBe(false);
    expect(ok(withComp({ keywords: many.slice(0, 15) }))).toBe(true);
  });
  it("FR-005-1 example count", () => {
    const ex = { title: "Title", code: "x" };
    expect(ok(withComp({ examples: [] }))).toBe(false);
    expect(ok(withComp({ examples: [ex, ex, ex, ex] }))).toBe(false);
    expect(ok(withComp({ examples: [ex, ex, ex] }))).toBe(true);
  });
  it("FR-005-1 a11y note count", () => {
    const n = "A long enough note.";
    expect(ok(withComp({ a11yNotes: [] }))).toBe(false);
    expect(ok(withComp({ a11yNotes: Array(9).fill(n) }))).toBe(false);
    expect(ok(withComp({ a11yNotes: Array(8).fill(n) }))).toBe(true);
  });
  it("FR-005-1 prop values sorted, unique and non-empty", () => {
    const p = (values: string[]) => withComp({ props: [prop({ values })] });
    expect(ok(p(["b", "a"]))).toBe(false);
    expect(ok(p(["a", "a"]))).toBe(false);
    expect(ok(p([]))).toBe(false);
    expect(ok(p(["a", "b"]))).toBe(true);
  });
  it("FR-005-1 deprecationNote needs deprecated", () => {
    expect(ok(withComp({ props: [prop({ deprecationNote: "Use x." })] }))).toBe(false);
    expect(
      ok(withComp({ props: [prop({ deprecated: true, deprecationNote: "Use x." })] })),
    ).toBe(true);
  });
  it("FR-005-1 components sorted by name and unique", () => {
    const b = component({ name: "Button" });
    const c = component({
      name: "Card",
      import: "import Card from '@mui/material/Card';",
    });
    expect(ok(file({ components: [b, c] }))).toBe(true);
    expect(ok(file({ components: [c, b] }))).toBe(false);
    expect(ok(file({ components: [b, b] }))).toBe(false);
  });
  it("FR-005-1 props sorted by name and unique", () => {
    const a = prop({ name: "a" });
    const b = prop({ name: "b" });
    expect(ok(withComp({ props: [a, b] }))).toBe(true);
    expect(ok(withComp({ props: [b, a] }))).toBe(false);
    expect(ok(withComp({ props: [a, a] }))).toBe(false);
  });
  it("FR-005-1 exports sorted by code point and unique", () => {
    expect(ok(file({ exports: ["Button", "Card"] }))).toBe(true);
    expect(ok(file({ exports: ["Card", "Button"] }))).toBe(false);
    expect(ok(file({ exports: ["Button", "Button"] }))).toBe(false);
    expect(ok(file({ exports: ["a", "B"] }))).toBe(false);
  });
});

const tok = (over: object = {}) => ({ path: "a.b", value: 1, usage: "Ten chars!!" , ...over });
const mode = () => ({
  palette: [tok()],
  spacing: [tok()],
  typography: [tok()],
  breakpoints: [tok()],
  shape: [tok()],
  shadows: [tok()],
});
const tokens = (modes: object) => ({ meta: { muiVersion: "9.6.0", generatorVersion: 1 }, modes });

describe("tokens schema", () => {
  it("FR-005-2 tokens schema groups, order and usage length", () => {
    const t = (m: object) => TokensFile.safeParse(tokens(m)).success;
    expect(t({ light: mode(), dark: mode() })).toBe(true);
    expect(t({ light: mode() })).toBe(false);
    const { shadows, ...missing } = mode();
    expect(shadows).toBeDefined();
    expect(t({ light: mode(), dark: missing })).toBe(false);
    const { palette, ...rest } = mode();
    expect(t({ light: mode(), dark: { ...rest, palette } })).toBe(false);
    expect(t({ light: mode(), dark: { ...mode(), shape: [] } })).toBe(false);
    const withUsage = (usage: string) => ({ ...mode(), palette: [tok({ usage })] });
    expect(t({ light: mode(), dark: withUsage("a".repeat(9)) })).toBe(false);
    expect(t({ light: mode(), dark: withUsage("a".repeat(10)) })).toBe(true);
    expect(t({ light: mode(), dark: withUsage("a".repeat(200)) })).toBe(true);
    expect(t({ light: mode(), dark: withUsage("a".repeat(201)) })).toBe(false);
    const dup = { ...mode(), palette: [tok({ path: "a.b" }), tok({ path: "a.b" })] };
    expect(t({ light: mode(), dark: dup })).toBe(false);
    const uniq = { ...mode(), palette: [tok({ path: "a.b" }), tok({ path: "a.c" })] };
    expect(t({ light: mode(), dark: uniq })).toBe(true);
  });
});

describe("curation schemas", () => {
  const entry = (over: object = {}) => ({
    category: "inputs",
    summary: "Triggers an action or navigation.",
    keywords: ["action"],
    a11yNotes: ["Use a visible text label."],
    examples: [{ title: "Primary", code: "<Button />" }],
    ...over,
  });
  const cur = (over: object) =>
    CurationFile.safeParse({ $schema: "x", components: { Button: entry(over) } }).success;
  it("FR-005-3 curation and token-usage schemas", () => {
    expect(cur({})).toBe(true);
    expect(cur({ category: "other" })).toBe(false);
    expect(cur({ summary: "Short." })).toBe(false);
    expect(cur({ summary: "No final period at all here" })).toBe(false);
    expect(cur({ keywords: ["Bad"] })).toBe(false);
    expect(cur({ a11yNotes: [] })).toBe(false);
    expect(cur({ examples: [] })).toBe(false);
    expect(CurationFile.safeParse({ components: { button: entry() } }).success).toBe(false);
    const u = (v: unknown) => TokenUsageFile.safeParse(v).success;
    expect(u({ $schema: "x", rules: [{ match: "shadows.*", usage: "Elevation only." }] })).toBe(true);
    expect(u({ rules: [] })).toBe(true);
    expect(u({})).toBe(false);
    expect(u({ rules: [{ match: "x" }] })).toBe(false);
    expect(u({ rules: [{ usage: "Elevation only." }] })).toBe(false);
  });
});
