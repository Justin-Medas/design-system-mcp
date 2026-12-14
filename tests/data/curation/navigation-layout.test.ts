import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CurationFile } from "../../../src/data/schemas.js";
import { checkExampleModule } from "../../helpers/example-checks.js";
import { typecheckFiles } from "../../helpers/tsc-sandbox.js";

const NAVIGATION_NAMES = [
  "Drawer",
  "Link",
  "Menu",
  "MenuItem",
  "Step",
  "StepLabel",
  "Stepper",
  "Tab",
  "Tabs",
];

const LAYOUT_NAMES = ["Box", "Container", "Grid", "Stack"];

const raw: unknown = JSON.parse(
  readFileSync(join(process.cwd(), "curation/components.json"), "utf8"),
);

function entriesIn(category: string) {
  const parsed = CurationFile.parse(raw);
  return Object.entries(parsed.components).filter(
    ([, entry]) => entry.category === category,
  );
}

function navigationAndLayout() {
  return [...entriesIn("navigation"), ...entriesIn("layout")];
}

describe("navigation and layout curation", () => {
  it("FR-027-1 the category has exactly the specs/08 §2 components", () => {
    expect(entriesIn("navigation").map(([name]) => name)).toEqual(NAVIGATION_NAMES);
    expect(entriesIn("layout").map(([name]) => name)).toEqual(LAYOUT_NAMES);
  });

  it("FR-027-2 entries pass the curation schema", () => {
    const result = CurationFile.safeParse(raw);
    expect(result.success).toBe(true);
    for (const [name, entry] of navigationAndLayout()) {
      expect(entry.examples.length, name).toBeGreaterThanOrEqual(1);
      expect(entry.examples.length, name).toBeLessThanOrEqual(3);
      expect(entry.a11yNotes.length, name).toBeGreaterThanOrEqual(1);
    }
  });

  it("FR-027-3 examples follow the example module rules", () => {
    for (const [name, entry] of navigationAndLayout()) {
      for (const example of entry.examples) {
        expect(
          checkExampleModule(example.code, {
            exportName: "Example",
            maxLines: 40,
          }),
          name,
        ).toEqual([]);
      }
    }
  });

  it("FR-027-4 examples and component imports typecheck", async () => {
    const files: Record<string, string> = {};
    for (const [name, entry] of navigationAndLayout()) {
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
    expect(result).toEqual(
      Object.fromEntries(Object.keys(files).map((file) => [file, []])),
    );
  }, 300000);
});
