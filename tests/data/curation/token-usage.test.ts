import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { TokenUsageFile } from "../../../src/data/schemas.js";
import { buildTokenModes, findUsage } from "../../../scripts/snapshot/tokens.js";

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

  it("FR-023-5 typography.htmlFontSize gets the global usage, h1 gets the heading usage", () => {
    const raw: unknown = JSON.parse(
      readFileSync(join(process.cwd(), "curation/token-usage.json"), "utf8"),
    );
    const { rules } = TokenUsageFile.parse(raw);
    expect(findUsage(rules, "typography.htmlFontSize")).toBe(
      "Global typography setting such as font family, base size or font weight.",
    );
    expect(findUsage(rules, "typography.h1.fontSize")).toBe(
      "Heading variant typography; set it with the Typography variant prop.",
    );
  });

  it("FR-068-2 palette.text.icon is dark only and says so", () => {
    const raw: unknown = JSON.parse(
      readFileSync(join(process.cwd(), "curation/token-usage.json"), "utf8"),
    );
    const { rules } = TokenUsageFile.parse(raw);
    const { modes, problems } = buildTokenModes(rules);
    expect(problems).toEqual([]);
    const icon = "Icon color on dark surfaces. Dark mode only: the light theme has no such token.";
    expect(findUsage(rules, "palette.text.icon")).toBe(icon);
    expect(modes.dark.palette.find((t) => t.path === "palette.text.icon")?.usage).toBe(icon);
    expect(modes.light.palette.some((t) => t.path === "palette.text.icon")).toBe(false);
    expect(findUsage(rules, "palette.text.primary")).toBe(
      "Text colors for primary, secondary and disabled copy on surfaces.",
    );
  });
});
