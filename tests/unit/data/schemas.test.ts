import { describe, it, expect } from "vitest";
import {
  ComponentsFile,
  TokensFile,
  CurationFile,
  TokenUsageFile,
  Pattern,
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

const pattern = (over: object = {}) => ({
  id: "fixture-sign-in",
  name: "Sign-in form",
  summary: "A centered card with email and password fields and a primary submit button.",
  status: "draft",
  triggers: ["sign in", "log in", "login", "sign in form", "login page"],
  keywords: ["auth", "password", "email"],
  components: ["Button", "TextField"],
  layoutNotes: ["Place the card in the vertical center.", "Stack the fields with even spacing.", "Keep the form narrow."],
  a11yNotes: ["Label every field with a visible label.", "Submit on Enter with a real form.", "Use autocomplete tokens."],
  exampleCode: "export default function X() { return null; }",
  ...over,
});
const patternOk = (over: object = {}) => Pattern.safeParse(pattern(over)).success;
const approved = { status: "approved", reviewedBy: "Reviewer", reviewedAt: "2026-05-01" };

describe("pattern schema", () => {
  it("FR-011-1 accepts a valid draft pattern", () => {
    expect(patternOk()).toBe(true);
  });
  it("FR-011-1 accepts a pattern with a leading $schema string", () => {
    const withSchema = { $schema: "../../schemas/pattern.schema.json", ...pattern() };
    expect(Pattern.safeParse(withSchema).success).toBe(true);
  });
  it("FR-011-1 accepts an approved pattern with reviewedBy and reviewedAt", () => {
    expect(patternOk(approved)).toBe(true);
  });
  it("FR-011-1 rejects an id not matching the id pattern", () => {
    expect(patternOk({ id: "Bad_id" })).toBe(false);
    expect(patternOk({ id: "a" })).toBe(false);
    expect(patternOk({ id: "a".repeat(41) })).toBe(false);
    expect(patternOk({ id: "a".repeat(40) })).toBe(true);
  });
  it("FR-011-1 rejects a trigger that is not normalized", () => {
    expect(patternOk({ triggers: ["Sign In", "log in", "login", "sign in form", "login page"] })).toBe(false);
    expect(patternOk({ triggers: ["a", "log in", "login", "sign in form", "login page"] })).toBe(false);
  });
  it("FR-011-1 rejects fewer than 5 triggers", () => {
    expect(patternOk({ triggers: ["sign in", "log in", "login", "sign in form"] })).toBe(false);
  });
  it("FR-011-1 rejects duplicate triggers", () => {
    expect(patternOk({ triggers: ["sign in", "sign in", "login", "sign in form", "login page"] })).toBe(false);
  });
  it("FR-011-1 rejects a keyword not matching the keyword pattern", () => {
    expect(patternOk({ keywords: ["Auth", "password", "email"] })).toBe(false);
    expect(patternOk({ keywords: ["a", "password", "email"] })).toBe(false);
  });
  it("FR-011-1 rejects fewer than 3 layout notes", () => {
    const note = "Place the card in the vertical center.";
    expect(patternOk({ layoutNotes: [note, note] })).toBe(false);
    expect(patternOk({ layoutNotes: [note, note, note] })).toBe(true);
  });
  it("FR-011-1 rejects an approved pattern without reviewedBy", () => {
    expect(patternOk({ status: "approved", reviewedAt: "2026-05-01" })).toBe(false);
  });
  it("FR-011-1 rejects an approved pattern without reviewedAt", () => {
    expect(patternOk({ status: "approved", reviewedBy: "Reviewer" })).toBe(false);
  });
  it("FR-011-1 rejects a draft pattern with reviewedBy and reviewedAt", () => {
    expect(patternOk({ reviewedBy: "Reviewer", reviewedAt: "2026-05-01" })).toBe(false);
  });
  it("FR-011-1 rejects a reviewedAt not in YYYY-MM-DD form", () => {
    expect(patternOk({ status: "approved", reviewedBy: "Reviewer", reviewedAt: "2026-5-1" })).toBe(false);
    expect(patternOk({ status: "approved", reviewedBy: "Reviewer", reviewedAt: "05/01/2026" })).toBe(false);
  });
  it("FR-011-1 trigger and keyword count boundaries", () => {
    const triggers = Array.from({ length: 21 }, (_, i) => `trigger ${String.fromCharCode(97 + i)}`);
    expect(patternOk({ triggers: triggers.slice(0, 20) })).toBe(true);
    expect(patternOk({ triggers })).toBe(false);
    const keywords = Array.from({ length: 21 }, (_, i) => `kw${i}`);
    expect(patternOk({ keywords: keywords.slice(0, 20) })).toBe(true);
    expect(patternOk({ keywords })).toBe(false);
  });
});

describe("pattern schema boundaries", () => {
  const messages = (over: object) =>
    (Pattern.safeParse(pattern(over)).error?.issues ?? []).map((i) => i.message);
  const note = (n: number) => "x".repeat(n);

  it("FR-011-1 id pattern boundaries", () => {
    expect(patternOk({ id: "ab" })).toBe(true);
    expect(patternOk({ id: "a1-b" })).toBe(true);
    expect(patternOk({ id: "1ab" })).toBe(false);
    expect(patternOk({ id: "ab_c" })).toBe(false);
  });
  it("FR-011-1 name and summary length boundaries", () => {
    expect(patternOk({ name: "abc" })).toBe(true);
    expect(patternOk({ name: "ab" })).toBe(false);
    expect(patternOk({ name: "a".repeat(60) })).toBe(true);
    expect(patternOk({ name: "a".repeat(61) })).toBe(false);
    expect(patternOk({ summary: "a".repeat(20) })).toBe(true);
    expect(patternOk({ summary: "a".repeat(19) })).toBe(false);
    expect(patternOk({ summary: "a".repeat(240) })).toBe(true);
    expect(patternOk({ summary: "a".repeat(241) })).toBe(false);
  });
  it("FR-011-1 trigger length boundaries", () => {
    const with1 = (t: string) => ["sign in", "log in", "login", "sign in form", t];
    expect(patternOk({ triggers: with1("ab") })).toBe(true);
    expect(patternOk({ triggers: with1("a") })).toBe(false);
    expect(patternOk({ triggers: with1("a".repeat(60)) })).toBe(true);
    expect(patternOk({ triggers: with1("a".repeat(61)) })).toBe(false);
  });
  it("FR-011-1 keyword length boundaries", () => {
    expect(patternOk({ keywords: ["ab", "cd", "ef"] })).toBe(true);
    expect(patternOk({ keywords: ["a1", "cd", "ef"] })).toBe(true);
    expect(patternOk({ keywords: ["a", "cd", "ef"] })).toBe(false);
    expect(patternOk({ keywords: ["a".repeat(30), "cd", "ef"] })).toBe(true);
    expect(patternOk({ keywords: ["a".repeat(31), "cd", "ef"] })).toBe(false);
    expect(patternOk({ keywords: ["ab", "cd"] })).toBe(false);
  });
  it("FR-011-1 note length and count boundaries", () => {
    expect(patternOk({ layoutNotes: [note(10), note(10), note(10)] })).toBe(true);
    expect(patternOk({ layoutNotes: [note(9), note(10), note(10)] })).toBe(false);
    expect(patternOk({ a11yNotes: [note(300), note(300), note(300)] })).toBe(true);
    expect(patternOk({ a11yNotes: [note(301), note(300), note(300)] })).toBe(false);
    expect(patternOk({ a11yNotes: Array(10).fill(note(10)) })).toBe(true);
    expect(patternOk({ a11yNotes: Array(11).fill(note(10)) })).toBe(false);
    expect(patternOk({ a11yNotes: [note(10), note(10)] })).toBe(false);
  });
  it("FR-011-1 components rules", () => {
    expect(patternOk({ components: ["Button"] })).toBe(true);
    expect(patternOk({ components: ["button"] })).toBe(false);
    expect(patternOk({ components: [] })).toBe(false);
    expect(patternOk({ components: ["Button", "Button"] })).toBe(false);
    expect(patternOk({ components: Array.from({ length: 30 }, (_, i) => `C${i}`) })).toBe(true);
    expect(patternOk({ components: Array.from({ length: 31 }, (_, i) => `C${i}`) })).toBe(false);
  });
  it("FR-011-1 exampleCode length and reviewedBy rules", () => {
    expect(patternOk({ exampleCode: "" })).toBe(false);
    expect(patternOk({ exampleCode: "x".repeat(12000) })).toBe(true);
    expect(patternOk({ exampleCode: "x".repeat(12001) })).toBe(false);
    expect(patternOk({ status: "approved", reviewedBy: "", reviewedAt: "2026-05-01" })).toBe(false);
  });
  it("FR-011-1 reviewedAt must be exactly YYYY-MM-DD", () => {
    expect(patternOk({ status: "approved", reviewedBy: "R", reviewedAt: "2026-05-01" })).toBe(true);
    expect(patternOk({ status: "approved", reviewedBy: "R", reviewedAt: "x2026-05-01" })).toBe(false);
    expect(patternOk({ status: "approved", reviewedBy: "R", reviewedAt: "2026-05-01x" })).toBe(false);
  });
  it("FR-011-1 review rule messages", () => {
    expect(messages({ status: "approved", reviewedAt: "2026-05-01" })).toEqual([
      "approved patterns need reviewedBy and reviewedAt",
    ]);
    expect(messages({ status: "approved" })).toEqual(["approved patterns need reviewedBy and reviewedAt"]);
    expect(messages({ reviewedBy: "R" })).toEqual(["draft patterns must not have reviewedBy or reviewedAt"]);
    expect(messages({ reviewedAt: "2026-05-01" })).toEqual([
      "draft patterns must not have reviewedBy or reviewedAt",
    ]);
    expect(messages({ triggers: ["sign in", "sign in", "a b", "c d", "e f"] })).toEqual([
      "triggers must be unique",
    ]);
    expect(messages({ triggers: ["Sign In", "log in", "login", "sign in form", "login page"] })).toEqual([
      "trigger must be normalized (normalize(t) === t)",
    ]);
  });
});
