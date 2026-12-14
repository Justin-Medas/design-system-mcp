import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { TokenUsageFile } from "../../../src/data/schemas.js";
import { buildTokenModes } from "../../../scripts/snapshot/tokens.js";

describe("token usage curation", () => {
  it("FR-023-5 token-usage rules cover every token of both modes", () => {
    const raw: unknown = JSON.parse(
      readFileSync(join(process.cwd(), "curation/token-usage.json"), "utf8"),
    );
    const parsed = TokenUsageFile.parse(raw);
    const { modes, problems } = buildTokenModes(parsed.rules);
    expect(problems).toEqual([]);
    expect(modes.light.palette.length).toBe(57);
    expect(modes.dark.shadows.length).toBe(25);
    for (const r of parsed.rules) {
      expect(r.usage.length).toBeGreaterThanOrEqual(10);
      expect(r.usage.length).toBeLessThanOrEqual(200);
    }
  });
});
