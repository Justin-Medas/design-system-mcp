import { readFileSync } from "node:fs";
import ts from "typescript";
import { beforeAll, describe, expect, it } from "vitest";
import { Prop } from "../../../src/data/schemas.js";
import { extractProps } from "../../../scripts/snapshot/props.js";
import { buildEntrySource, buildProgram, type CuratedEntry, type SnapshotProgram } from "../../../scripts/snapshot/program.js";

const entry = (summary: string): CuratedEntry => ({
  category: "inputs",
  summary,
  keywords: ["a", "b"],
  a11yNotes: ["note"],
  examples: [{ title: "t", code: "c" }],
});

const curated = (JSON.parse(readFileSync("curation/components.json", "utf8")) as { components: Record<string, CuratedEntry> }).components;
const curatedNames = Object.keys(curated).sort();

let snap: SnapshotProgram;
beforeAll(() => {
  snap = buildProgram({ Button: entry("Button summary"), Box: entry("Box summary") });
}, 120_000);

describe("generator program", () => {
  it("FR-021-1 exports list", () => {
    const e = snap.exports;
    expect(e).toContain("Button");
    expect(e).toContain("ButtonProps");
    expect(e).toContain("createTheme");
    expect(e).not.toContain("default");
    expect(new Set(e).size).toBe(e.length);
    expect(e).toEqual([...e].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)));
  });

  it("FR-021-2 import, docsUrl and inheritsFrom", () => {
    const button = snap.components.find((c) => c.name === "Button");
    expect(button?.import).toBe("import Button from '@mui/material/Button';");
    expect(button?.inheritsFrom).toBe("ButtonBase");
    expect(button?.docsUrl).toBe("https://mui.com/material-ui/react-button-group/");
    const box = snap.components.find((c) => c.name === "Box");
    expect(box?.inheritsFrom).toBeNull();
    expect(box?.import).toBe("import Box from '@mui/material/Box';");
    expect(snap.propsTypes.has("Button")).toBe(true);
    expect(snap.propsTypes.get("Button")?.getProperty("variant")?.getName()).toBe("variant");
  });

  it("FR-021-3 uncurated or missing names are reported", () => {
    const s = buildProgram({ Zzz: entry("x"), InitColorSchemeScript: entry("y"), Button: entry("z") });
    expect(s.problems).toEqual([
      "curation/components.json: '@mui/material/InitColorSchemeScript' does not export 'InitColorSchemeScriptProps'.",
      `curation/components.json: 'Zzz' is not exported by @mui/material ${s.muiVersion}.`,
    ]);
    expect(s.components.map((c) => c.name)).toEqual(["Button"]);
    expect(snap.problems).toEqual([]);
  }, 120_000);

  it("FR-021-4 version and curated fields", () => {
    const pkg = JSON.parse(readFileSync("node_modules/@mui/material/package.json", "utf8")) as { version: string };
    expect(snap.muiVersion).toBe(pkg.version);
    expect(snap.muiVersion).toBe("9.6.0");
    const b = snap.components.find((c) => c.name === "Button");
    expect(b).toMatchObject({
      category: "inputs",
      summary: "Button summary",
      keywords: ["a", "b"],
      a11yNotes: ["note"],
      examples: [{ title: "t", code: "c" }],
    });
  });

  it("FR-021-1 entry file source has one block per name", () => {
    expect(buildEntrySource(["Button"])).toBe(
      [
        "import * as Mui from '@mui/material';",
        "export type __Mui = typeof Mui;",
        "import Button from '@mui/material/Button';",
        "import type { ButtonProps } from '@mui/material/Button';",
        "export type __Props_Button = ButtonProps;",
        "export const __Component_Button = Button;",
        "",
      ].join("\n"),
    );
  });

  it("FR-067-1 entry file gives Autocomplete its type arguments", () => {
    expect(buildEntrySource(["Autocomplete", "Box"])).toBe(
      [
        "import * as Mui from '@mui/material';",
        "export type __Mui = typeof Mui;",
        "import Autocomplete from '@mui/material/Autocomplete';",
        "import type { AutocompleteProps } from '@mui/material/Autocomplete';",
        "export type __Props_Autocomplete = AutocompleteProps<unknown, boolean | undefined, boolean | undefined, boolean | undefined>;",
        "export const __Component_Autocomplete = Autocomplete;",
        "import Box from '@mui/material/Box';",
        "import type { BoxProps } from '@mui/material/Box';",
        "export type __Props_Box = BoxProps;",
        "export const __Component_Box = Box;",
        "",
      ].join("\n"),
    );
  });

  it("FR-067-2 Autocomplete props are extracted", () => {
    const s = buildProgram(curated, process.cwd());
    expect(s.problems).toEqual([]);
    expect(s.components.map((c) => c.name)).toEqual(curatedNames);
    expect(s.components).toHaveLength(68);
    const loc = s.program.getSourceFiles().find((f) => f.fileName.endsWith("snapshot-entry.ts"));
    const extracted = extractProps(s.checker, s.propsTypes.get("Autocomplete") as ts.Type, loc as ts.Node);
    const names = extracted.props.map((p) => p.name);
    expect(names).toContain("options");
    expect(names).toContain("renderInput");
    for (const p of extracted.props) {
      expect(Prop.safeParse(p).success).toBe(true);
    }
    expect(extracted.props.find((p) => p.name === "options")?.required).toBe(true);
    expect(extracted.props.find((p) => p.name === "renderInput")?.required).toBe(true);
  }, 120_000);

  it("FR-067-3 a props type that does not resolve is reported", () => {
    const s = buildProgram(curated, process.cwd(), {});
    expect(s.problems).toEqual([
      "curation/components.json: 'AutocompleteProps' does not resolve to a type; give it type arguments in specs/08 §3.",
    ]);
    const others = curatedNames.filter((n) => n !== "Autocomplete");
    expect(others).toHaveLength(67);
    expect(s.components.map((c) => c.name)).toEqual(others);
    expect([...s.propsTypes.keys()].sort()).toEqual(others);
    expect(s.propsTypes.has("Autocomplete")).toBe(false);
  }, 120_000);
});
