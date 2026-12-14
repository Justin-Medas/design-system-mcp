import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import ts from "typescript";
import { beforeAll, describe, expect, it } from "vitest";
import { buildProgram, type SnapshotProgram } from "../../../scripts/snapshot/program.js";
import { collapse, cut, extractProps, mergeDomAttributeSets, type ExtractedProps } from "../../../scripts/snapshot/props.js";

const entry = {
  category: "inputs",
  summary: "s",
  keywords: ["a"],
  a11yNotes: ["note"],
  examples: [],
};
const names = [
  "Box",
  "Button",
  "Checkbox",
  "FormControlLabel",
  "IconButton",
  "InputBase",
  "Select",
  "TextField",
  "Tooltip",
  "Typography",
];

let snap: SnapshotProgram;
const out: Record<string, ExtractedProps> = {};
beforeAll(() => {
  snap = buildProgram(Object.fromEntries(names.map((n) => [n, entry])));
  const loc = snap.program.getSourceFiles().find((f) => f.fileName.endsWith("snapshot-entry.ts"));
  for (const n of names) {
    out[n] = extractProps(snap.checker, snap.propsTypes.get(n) as never, loc as never);
  }
}, 180_000);

const prop = (c: string, p: string) => out[c]?.props.find((x) => x.name === p);

describe("generator props", () => {
  it("FR-022-1 props and DOM attributes are classified by declaration", () => {
    const button = out.Button as ExtractedProps;
    expect(prop("Button", "variant")).toBeDefined();
    expect(prop("Button", "id")).toBeUndefined();
    expect(button.attributes.HTMLAttributes).toContain("id");
    expect(button.attributes.AriaAttributes).toContain("aria-label");
    expect(button.attributes.ButtonHTMLAttributes).toContain("formAction");
    expect(button.domAttributeSets).toEqual(Object.keys(button.attributes));
    expect(button.domAttributeSets).toEqual([...button.domAttributeSets].sort());
    const names = button.props.map((p) => p.name);
    expect(names).toEqual([...names].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)));
    expect(prop("Button", "variant")?.description.length).toBeGreaterThan(0);
  });

  it("FR-022-2 values match the specs/05 §7.1 table", () => {
    expect(prop("Button", "size")?.values).toEqual(["large", "medium", "small"]);
    expect(prop("Button", "size")?.type).toBe("'large' | 'medium' | 'small'");
    expect(prop("Button", "color")?.values).toEqual([
      "error", "info", "inherit", "primary", "secondary", "success", "warning",
    ]);
    expect(prop("FormControlLabel", "labelPlacement")?.values).toEqual(["bottom", "end", "start", "top"]);
    expect(prop("TextField", "variant")?.values).toEqual(["filled", "outlined", "standard"]);
    const edge = prop("IconButton", "edge");
    expect(edge?.values).toEqual(["end", "start"]);
    expect(edge?.type).toBe("'end' | 'start' | false");
    const table: [string, string, string[]][] = [
      ["Button", "color", ["error", "info", "inherit", "primary", "secondary", "success", "warning"]],
      ["Button", "size", ["large", "medium", "small"]],
      ["Button", "variant", ["contained", "outlined", "text"]],
      ["Checkbox", "color", ["default", "error", "info", "primary", "secondary", "success", "warning"]],
      ["FormControlLabel", "labelPlacement", ["bottom", "end", "start", "top"]],
      ["IconButton", "color", ["default", "error", "info", "inherit", "primary", "secondary", "success", "warning"]],
      ["IconButton", "edge", ["end", "start"]],
      ["IconButton", "size", ["large", "medium", "small"]],
      ["Select", "variant", ["filled", "outlined", "standard"]],
      ["TextField", "size", ["medium", "small"]],
      ["TextField", "variant", ["filled", "outlined", "standard"]],
      [
        "Typography",
        "variant",
        ["body1", "body2", "button", "caption", "h1", "h2", "h3", "h4", "h5", "h6", "inherit", "overline", "subtitle1", "subtitle2"],
      ],
    ];
    for (const [c, p, v] of table) {
      expect(prop(c, p)?.values, `${c}.${p}`).toEqual(v);
      const q = v.map((x) => `'${x}'`).join(" | ");
      expect(prop(c, p)?.type, `${c}.${p}`).toBe(c === "IconButton" && p === "edge" ? `${q} | false` : q);
    }
    expect(prop("Button", "disabled")?.values).toBeUndefined();
    expect(prop("Button", "disabled")?.type).toBe("boolean | undefined");
    expect(prop("Button", "href")?.values).toBeUndefined();
    expect(prop("Button", "sx")?.values).toBeUndefined();
    expect(prop("TextField", "type")?.values).toBeUndefined();
  });

  it("FR-022-3 required flags", () => {
    expect(prop("FormControlLabel", "control")?.required).toBe(true);
    expect(prop("Tooltip", "children")?.required).toBe(true);
    expect(prop("Tooltip", "title")?.required).toBe(true);
    expect(prop("Button", "variant")?.required).toBe(false);
  });

  it("FR-022-4 type, description, default and deprecation text", () => {
    for (const n of names) {
      for (const p of out[n]?.props ?? []) {
        expect(p.type.length).toBeGreaterThan(0);
        expect(p.type.length).toBeLessThanOrEqual(300);
        expect(p.type).not.toMatch(/\s{2}|\n/);
        expect(p.description.length).toBeLessThanOrEqual(500);
        expect(p.description).not.toMatch(/\n/);
        if (p.deprecationNote !== undefined) expect(p.deprecated).toBe(true);
      }
    }
    expect(prop("Button", "variant")?.default).toBe("'text'");
    expect(prop("Button", "size")?.default).toBe("'medium'");
    expect(prop("Button", "disabled")?.default).toBe("false");
    expect(prop("Button", "href")?.default).toBeUndefined();
    expect(prop("Button", "sx")?.type).toBe("SxProps<Theme> | undefined");
    const focus = prop("Button", "focusVisibleClassName");
    const sym = snap.checker
      .getPropertiesOfType(snap.propsTypes.get("Button") as never)
      .find((x) => x.getName() === "focusVisibleClassName") as ts.Symbol;
    const full = collapse(ts.displayPartsToString(sym.getDocumentationComment(snap.checker)));
    expect(full.length).toBeGreaterThan(500);
    expect(focus?.description.length).toBe(500);
    expect(focus?.description.endsWith("…")).toBe(true);
    expect(focus?.description.slice(0, 499)).toBe(full.slice(0, 499));
    expect(cut("a".repeat(300), 300)).toBe("a".repeat(300));
    expect(cut("a".repeat(301), 300)).toBe("a".repeat(299) + "…");
    expect(collapse("  a \n\t b  ")).toBe("a b");
    const dep = prop("InputBase", "disableInjectingGlobalStyles");
    expect(dep?.deprecated).toBe(true);
    expect(dep?.deprecationNote).toBe(
      "The keyframes are injected with the input styles, so there is no longer a style sheet per input to avoid. This prop will be removed in a future major release. See [Migrating from deprecated APIs](/material-ui/migration/migrating-from-deprecated-apis/) for more details.",
    );
    const plain = prop("Button", "variant");
    expect("deprecated" in (plain as object)).toBe(false);
    expect("deprecationNote" in (plain as object)).toBe(false);
    // Keys follow specs/05 §1.2 order (specs/08 §7).
    expect(Object.keys(plain as object)).toEqual(["name", "type", "required", "default", "description", "values"]);
    expect(Object.keys(dep as object)).toEqual([
      "name", "type", "required", "default", "description", "deprecated", "deprecationNote",
    ]);
    expect(Object.keys(prop("Button", "href") as object)).toEqual(["name", "type", "required", "description"]);
  });

  it("FR-022-1 FR-022-4 a property declared outside MUI and React is a prop and its type is cut", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "fr022-"));
    const file = path.join(dir, "mini.ts");
    const long = Array.from({ length: 60 }, (_, i) => `"v${i}x"`).join(" | ");
    fs.writeFileSync(file, `export interface P { own?: { a: ${long} }; req: number }\nexport const x: P = { req: 1 };\n`);
    const program = ts.createProgram([file], { strict: true, noEmit: true });
    const checker = program.getTypeChecker();
    const sf = program.getSourceFile(file) as ts.SourceFile;
    const decl = sf.statements.find(ts.isInterfaceDeclaration) as ts.InterfaceDeclaration;
    const res = extractProps(checker, checker.getTypeAtLocation(decl), sf);
    fs.rmSync(dir, { recursive: true });
    expect(res.attributes).toEqual({});
    expect(res.domAttributeSets).toEqual([]);
    expect(res.props.map((p) => p.name)).toEqual(["own", "req"]);
    const own = res.props[0];
    expect(own?.type.length).toBe(300);
    expect(own?.type.endsWith("…")).toBe(true);
    expect(own?.type.startsWith("{ a: ")).toBe(true);
    expect(own?.required).toBe(false);
    expect(res.props[1]?.type).toBe("number");
    expect(res.props[1]?.required).toBe(true);
  });

  it("FR-022-5 slots", () => {
    const slots = out.TextField?.slots ?? [];
    expect(slots.length).toBeGreaterThan(0);
    const sn = slots.map((s) => s.name);
    expect(sn).toEqual([...sn].sort());
    expect(sn).toEqual(["formHelperText", "htmlInput", "input", "inputLabel", "root", "select"]);
    expect(slots.find((s) => s.name === "input")?.description).toBe("The component that renders the input.");
    expect(out.Box?.slots).toEqual([]);
  });

  it("FR-022-5 slot descriptions are cut at 300 characters", () => {
    // No MUI 9.6.0 slot description is over 300 characters, so declare one under a node_modules/@mui/ path.
    const words = (n: number) => Array.from({ length: n }, (_, i) => `w${i}`);
    const long = words(120); // 489 characters once collapsed
    const exact = "x".repeat(300);
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "fr022-"));
    const dir = path.join(root, "node_modules", "@mui", "fake");
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, "mini.ts");
    fs.writeFileSync(
      file,
      [
        "export interface P {",
        "  /** The slots. */",
        "  slots?: {",
        `    /**\n     * ${long.slice(0, 60).join("   ")}\n     * ${long.slice(60).join(" \t ")}\n     */`,
        "    big?: unknown;",
        `    /** ${exact} */`,
        "    edge?: unknown;",
        "  };",
        "}",
        "",
      ].join("\n"),
    );
    const program = ts.createProgram([file], { strict: true, noEmit: true });
    const checker = program.getTypeChecker();
    const sf = program.getSourceFile(file) as ts.SourceFile;
    const decl = sf.statements.find(ts.isInterfaceDeclaration) as ts.InterfaceDeclaration;
    const res = extractProps(checker, checker.getTypeAtLocation(decl), sf);
    fs.rmSync(root, { recursive: true });
    const full = long.join(" ");
    expect(full.length).toBeGreaterThan(300);
    expect(res.slots).toEqual([
      { name: "big", description: full.slice(0, 299) + "…" },
      { name: "edge", description: exact },
    ]);
  });

  it("FR-022-6 merged attribute sets", () => {
    expect(mergeDomAttributeSets([{ B: ["z", "a"], A: ["x"] }, { B: ["a", "m"], C: [] }])).toEqual({
      A: ["x"],
      B: ["a", "m", "z"],
      C: [],
    });
    expect(Object.keys(mergeDomAttributeSets([{ B: ["a"] }, { A: ["a"] }]))).toEqual(["A", "B"]);
    const merged = mergeDomAttributeSets(names.map((n) => (out[n] as ExtractedProps).attributes));
    expect(Object.keys(merged)).toEqual(Object.keys(merged).sort());
    expect(merged.HTMLAttributes).toContain("hidden");
  });
});
