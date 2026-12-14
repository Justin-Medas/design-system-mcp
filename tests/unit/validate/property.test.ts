import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { loadData } from "../../../src/data/load.js";
import { validate } from "../../../src/validate/index.js";
import { ValidationResult } from "../../../src/validate/issues.js";

const data = loadData(resolve("tests/fixtures/data"));

const corpus = readdirSync("tests/fixtures/code")
  .filter((file) => file.endsWith(".tsx"))
  .sort()
  .map((file) => readFileSync(`tests/fixtures/code/${file}`, "utf8"));

// FR-041: unknown-component case snippets (specs/06 §13).
corpus.push(
  "import { Buton } from '@mui/material';",
  "import Buton from '@mui/material/Buton';",
  "import { Button as B } from '@mui/material';",
  "import type { Foo } from '@mui/material';",
  "import { useTheme } from '@mui/material/styles';",
  "<Buton />",
);

interface Edit {
  readonly at: number;
  readonly deleteCount: number;
  readonly insert: string;
}

const editArb = fc.record({
  at: fc.nat(),
  deleteCount: fc.nat({ max: 10 }),
  insert: fc.string({ maxLength: 5 }),
});

function applyEdit(text: string, edit: Edit): string {
  const at = text.length === 0 ? 0 : edit.at % (text.length + 1);
  return text.slice(0, at) + edit.insert + text.slice(at + edit.deleteCount);
}

const snippetArb = fc
  .tuple(fc.constantFrom(...corpus), fc.array(editArb, { maxLength: 5 }))
  .map(([base, edits]) => edits.reduce(applyEdit, base));

describe("AC-VC-7 validate never throws and always returns a valid result", () => {
  it("AC-VC-7 validate never throws and its output passes the result schema", () => {
    fc.assert(
      fc.property(fc.oneof(fc.string({ maxLength: 200 }), snippetArb), (code) => {
        const result = validate(code, data);
        expect(ValidationResult.safeParse(result).success).toBe(true);
      }),
      { numRuns: 500 },
    );
  });
});
