import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CurationFile } from "../../../src/data/schemas.js";
import { checkExampleModule } from "../../helpers/example-checks.js";
import { typecheckFiles } from "../../helpers/tsc-sandbox.js";

const FEEDBACK_NAMES = [
  "Alert",
  "AlertTitle",
  "CircularProgress",
  "Dialog",
  "DialogActions",
  "DialogContent",
  "DialogTitle",
  "LinearProgress",
  "Skeleton",
  "Snackbar",
];

const SURFACES_NAMES = [
  "AppBar",
  "Card",
  "CardActions",
  "CardContent",
  "CardHeader",
  "Paper",
  "Toolbar",
];

const raw: unknown = JSON.parse(
  readFileSync(join(process.cwd(), "curation/components.json"), "utf8"),
);

function entriesIn(category: string) {
  const parsed = CurationFile.parse(raw);
  return Object.entries(parsed.components).filter(
    ([, entry]) => entry.category === category,
  );
}

function feedbackAndSurfaces() {
  return [...entriesIn("feedback"), ...entriesIn("surfaces")];
}

describe("feedback and surfaces curation", () => {
  it("FR-026-1 the category has exactly the specs/08 §2 components", () => {
    expect(entriesIn("feedback").map(([name]) => name)).toEqual(FEEDBACK_NAMES);
    expect(entriesIn("surfaces").map(([name]) => name)).toEqual(SURFACES_NAMES);
  });

  it("FR-026-2 entries pass the curation schema", () => {
    const result = CurationFile.safeParse(raw);
    expect(result.success).toBe(true);
    for (const [name, entry] of feedbackAndSurfaces()) {
      expect(entry.examples.length, name).toBeGreaterThanOrEqual(1);
      expect(entry.examples.length, name).toBeLessThanOrEqual(3);
      expect(entry.a11yNotes.length, name).toBeGreaterThanOrEqual(1);
    }
  });

  it("FR-026-3 examples follow the example module rules", () => {
    for (const [name, entry] of feedbackAndSurfaces()) {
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

  it("FR-026-4 examples and component imports typecheck", async () => {
    const files: Record<string, string> = {};
    for (const [name, entry] of feedbackAndSurfaces()) {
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
