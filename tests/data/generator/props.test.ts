import { beforeAll, describe, expect, it } from "vitest";
import { buildProgram, type SnapshotProgram } from "../../../scripts/snapshot/program.js";
import { extractProps, mergeDomAttributeSets, type ExtractedProps } from "../../../scripts/snapshot/props.js";

const entry = {
  category: "inputs",
  summary: "s",
  keywords: ["a"],
  a11yNotes: ["note"],
  examples: [],
};
const names = ["Box", "Button", "FormControlLabel", "IconButton", "TextField", "Tooltip", "Typography"];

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
    expect(prop("Typography", "variant")?.values).toContain("subtitle2");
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
    const all = names.flatMap((n) => out[n]?.props ?? []);
    expect(all.some((p) => p.description.endsWith("…") && p.description.length === 500)).toBe(
      all.some((p) => p.description.length === 500),
    );
    expect(all.filter((p) => p.deprecated).every((p) => p.deprecated === true)).toBe(true);
  });

  it("FR-022-5 slots", () => {
    const slots = out.TextField?.slots ?? [];
    expect(slots.length).toBeGreaterThan(0);
    const sn = slots.map((s) => s.name);
    expect(sn).toEqual([...sn].sort());
    expect(sn).toContain("input");
    expect(sn).toContain("root");
    expect(slots.find((s) => s.name === "root")?.description.length).toBeGreaterThan(0);
    expect(out.Box?.slots).toEqual([]);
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
