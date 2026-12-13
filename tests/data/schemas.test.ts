import { readFileSync } from "node:fs";
import { it, expect } from "vitest";
import { SCHEMA_FILES } from "../../src/data/schemas.js";
import { render } from "../../scripts/generate-schemas.js";

it("AC-DATA-1 checked-in JSON Schemas equal fresh generator output", () => {
  for (const [file, schema] of Object.entries(SCHEMA_FILES)) {
    expect(readFileSync(`schemas/${file}`, "utf8"), file).toBe(render(schema));
  }
});
