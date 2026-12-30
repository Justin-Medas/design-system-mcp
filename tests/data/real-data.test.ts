import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { loadData } from "../../src/data/load.js";

const curated = Object.keys(
  (JSON.parse(readFileSync("curation/components.json", "utf8")) as { components: Record<string, unknown> }).components,
).sort();
const muiVersion = (JSON.parse(readFileSync("node_modules/@mui/material/package.json", "utf8")) as { version: string }).version;

describe("real data", () => {
  it("AC-DATA-3 data/ loads without errors", () => {
    const data = loadData("data");
    expect(data.components.components.length).toBe(curated.length);
    expect(data.tokens.modes.light.palette.length).toBeGreaterThan(0);
  });

  it("AC-GEN-5 every curated component has every field and muiVersion matches the installed MUI", () => {
    const { components, tokens } = loadData("data");
    expect(components.meta.muiVersion).toBe(muiVersion);
    expect(tokens.meta.muiVersion).toBe(muiVersion);
    expect(components.meta.componentCount).toBe(curated.length);
    expect(components.components.map((c) => c.name)).toEqual(curated);
    const keys = ["a11yNotes", "category", "docsUrl", "domAttributeSets", "examples", "import", "inheritsFrom", "keywords", "name", "props", "slots", "summary"];
    for (const c of components.components) {
      expect(Object.keys(c).sort(), c.name).toEqual(keys);
      expect(c.props.length, c.name).toBeGreaterThan(0);
    }
  });
});
