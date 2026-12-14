import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CurationFile } from "../../../src/data/schemas.js";
import { checkExampleModule } from "../../helpers/example-checks.js";
import { typecheckFiles } from "../../helpers/tsc-sandbox.js";

const INPUT_NAMES = [
  "Autocomplete",
  "Button",
  "Checkbox",
  "FormControl",
  "FormControlLabel",
  "FormHelperText",
  "FormLabel",
  "IconButton",
  "InputAdornment",
  "InputLabel",
  "OutlinedInput",
  "Radio",
  "RadioGroup",
  "Select",
  "Slider",
  "Switch",
  "TextField",
  "ToggleButton",
  "ToggleButtonGroup",
];

const raw: unknown = JSON.parse(readFileSync(join(process.cwd(), "curation/components.json"), "utf8"));

function inputEntries() {
  const parsed = CurationFile.parse(raw);
  return Object.entries(parsed.components).filter(([, entry]) => entry.category === "inputs");
}

describe("inputs curation", () => {
  it("FR-024-1 the category has exactly the specs/08 §2 components", () => {
    const names = inputEntries().map(([name]) => name);
    expect(names).toEqual(INPUT_NAMES);
  });

  it("FR-024-2 entries pass the curation schema", () => {
    const result = CurationFile.safeParse(raw);
    expect(result.success).toBe(true);
    for (const [, entry] of inputEntries()) {
      expect(entry.examples.length).toBeGreaterThanOrEqual(1);
      expect(entry.examples.length).toBeLessThanOrEqual(3);
      expect(entry.a11yNotes.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("FR-024-3 examples follow the example module rules", () => {
    for (const [name, entry] of inputEntries()) {
      for (const example of entry.examples) {
        expect(checkExampleModule(example.code, { exportName: "Example", maxLines: 40 }), name).toEqual([]);
      }
    }
  });

  it("FR-024-4 examples and component imports typecheck", async () => {
    const files: Record<string, string> = {};
    for (const [name, entry] of inputEntries()) {
      entry.examples.forEach((example, i) => {
        files[`${name}-example-${i}.tsx`] = example.code;
      });
      files[`${name}-import.tsx`] =
        `import ${name} from "@mui/material/${name}";\n` +
        `import type { ${name}Props } from "@mui/material/${name}";\n` +
        `export const component = ${name};\n` +
        `export type { ${name}Props };\n`;
    }
    const result = await typecheckFiles(files);
    expect(result).toEqual(Object.fromEntries(Object.keys(files).map((file) => [file, []])));
  }, 300000);
});
