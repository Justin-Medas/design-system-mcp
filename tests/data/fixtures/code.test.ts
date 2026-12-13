import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ValidationResult } from "../../../src/validate/issues.js";

const DIR = "tests/fixtures/code";
const FILES = ["known-good", "known-bad", "parse-error"] as const;

function source(name: string): string {
  return readFileSync(`${DIR}/${name}.tsx`, "utf8");
}

describe("FR-012-3 code fixtures and known-bad expected positions", () => {
  it("FR-012-3 code fixtures have LF line endings and one final newline", () => {
    for (const name of FILES) {
      const text = source(name);
      expect(text.includes("\r"), name).toBe(false);
      expect(text.endsWith("\n"), name).toBe(true);
      expect(text.endsWith("\n\n"), name).toBe(false);
    }
  });

  it("FR-012-3 known-bad.expected.json points at the expected tokens", () => {
    const expected = ValidationResult.parse(
      JSON.parse(readFileSync(`${DIR}/known-bad.expected.json`, "utf8")),
    );
    const lines = source("known-bad").split("\n");

    const positions = expected.issues.map((i) => {
      const token = lines[i.line - 1]?.slice(i.column - 1).match(/^(<\w+|'[^']*'|"[^"]*"|\w+)/)?.[0];
      return [i.line, i.column, token];
    });
    expect(positions).toEqual([
      [1, 46, "Buton"],
      [6, 23, "'#1976d2'"],
      [6, 43, "'16px'"],
      [7, 23, '"big"'],
      [7, 29, "colour"],
      [8, 7, "<TextField"],
      [9, 7, "<IconButton"],
    ]);
    expect(expected.issues.map((i) => i.rule)).toEqual([
      "unknown-component",
      "hardcoded-color",
      "hardcoded-spacing",
      "invalid-variant",
      "unknown-prop",
      "a11y-missing-label",
      "a11y-icon-button-label",
    ]);
    expect(expected.valid).toBe(false);
    expect(expected.errorCount).toBe(5);
    expect(expected.warningCount).toBe(2);
    expect(expected.issues.map((i) => i.fix)).toEqual([
      "Did you mean 'Button'?",
      "Use the theme token 'primary.main' (for example sx={{ color: 'primary.main' }}).",
      "Use theme spacing 2 (for example sx={{ p: 2 }}), which is 16px.",
      "Use one of: contained, outlined, text.",
      "Did you mean 'color'?",
      'Add a label prop, for example label="Email".',
      'Add aria-label describing the action, for example aria-label="Delete transaction", or wrap it in a Tooltip with a title.',
    ]);
  });

  it("FR-012-3 parse-error.expected.json points at the closing tag", () => {
    const expected = ValidationResult.parse(
      JSON.parse(readFileSync(`${DIR}/parse-error.expected.json`, "utf8")),
    );
    const [issue] = expected.issues;
    expect(issue?.line).toBe(1);
    expect(source("parse-error").split("\n")[0]?.slice((issue?.column ?? 0) - 1)).toMatch(/^<\/Buton>/);
  });
});
