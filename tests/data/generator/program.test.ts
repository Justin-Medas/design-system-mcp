import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { buildEntrySource, buildProgram, type CuratedEntry, type SnapshotProgram } from "../../../scripts/snapshot/program.js";

const entry = (summary: string): CuratedEntry => ({
  category: "inputs",
  summary,
  keywords: ["a", "b"],
  a11yNotes: ["note"],
  examples: [{ title: "t", code: "c" }],
});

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
});
