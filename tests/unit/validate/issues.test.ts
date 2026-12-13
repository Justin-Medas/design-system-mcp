import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { finalize, Issue, ValidationResult, type Issue as IssueType } from "../../../src/validate/issues.js";

const EXPECTED_FILES = [
  "tests/fixtures/code/known-good.expected.json",
  "tests/fixtures/code/known-bad.expected.json",
  "tests/fixtures/code/parse-error.expected.json",
];

function readJson(path: string): unknown {
  return JSON.parse(readFileSync(path, "utf8"));
}

function knownBad(): Record<string, unknown> {
  return structuredClone(readJson("tests/fixtures/code/known-bad.expected.json")) as Record<string, unknown>;
}

function withIssue(result: Record<string, unknown>, index: number, patch: Record<string, unknown>) {
  const issues = result.issues as Record<string, unknown>[];
  issues[index] = { ...issues[index], ...patch };
  return result;
}

describe("FR-012-1 result schema accepts the expected files and rejects bad results", () => {
  it("FR-012-1 result schema accepts the expected files and rejects bad results", () => {
    for (const file of EXPECTED_FILES) {
      expect(ValidationResult.safeParse(readJson(file)).success, file).toBe(true);
    }

    expect(ValidationResult.safeParse(withIssue(knownBad(), 0, { rule: "no-such-rule" })).success).toBe(false);
    expect(ValidationResult.safeParse(withIssue(knownBad(), 0, { severity: "warning" })).success).toBe(false);
    expect(ValidationResult.safeParse(withIssue(knownBad(), 1, { severity: "error" })).success).toBe(false);
    const wrongSeverity = Issue.safeParse({ rule: "unknown-prop", severity: "warning", line: 1, column: 1, message: "x" });
    expect(wrongSeverity.success).toBe(false);
    expect(wrongSeverity.error?.issues.map((i) => i.path)).toEqual([["severity"]]);
    const wrongSeverityError = Issue.safeParse({ rule: "hardcoded-color", severity: "error", line: 1, column: 1, message: "x" });
    expect(wrongSeverityError.success).toBe(false);
    expect(wrongSeverityError.error?.issues.map((i) => i.path)).toEqual([["severity"]]);
    expect(ValidationResult.safeParse(withIssue(knownBad(), 0, { line: 0 })).success).toBe(false);
    expect(ValidationResult.safeParse(withIssue(knownBad(), 0, { column: 0 })).success).toBe(false);
    expect(ValidationResult.safeParse({ ...knownBad(), errorCount: 4 }).success).toBe(false);
    expect(ValidationResult.safeParse({ ...knownBad(), warningCount: 1 }).success).toBe(false);
    expect(ValidationResult.safeParse({ ...knownBad(), valid: true }).success).toBe(false);
    expect(ValidationResult.safeParse({ ...knownBad(), valid: false, errorCount: 0, warningCount: 2, issues: [] }).success).toBe(false);
  });
});

describe("FR-012-2 finalize dedupes, sorts and counts", () => {
  it("FR-012-2 finalize dedupes, sorts and counts", () => {
    const issue = (rule: string, line: number, column: number, message: string): IssueType =>
      Issue.parse({
        rule,
        severity: rule.startsWith("hardcoded") ? "warning" : "error",
        line,
        column,
        message,
      });

    const b = issue("hardcoded-color", 1, 5, "first");
    const g = issue("hardcoded-spacing", 1, 5, "other rule, same place");
    const a = issue("unknown-prop", 2, 1, "a");
    const c = issue("a11y-missing-label", 2, 1, "c");
    const f = issue("a11y-icon-button-label", 2, 2, "f");
    const dup = issue("hardcoded-color", 1, 5, "duplicate, dropped");

    expect(finalize([a, b, f, c, dup, g], "9.6.0")).toEqual({
      valid: false,
      errorCount: 3,
      warningCount: 2,
      issues: [b, g, c, a, f],
      muiVersion: "9.6.0",
    });
    expect(finalize([b], "9.6.0")).toEqual({
      valid: true,
      errorCount: 0,
      warningCount: 1,
      issues: [b],
      muiVersion: "9.6.0",
    });
    expect(finalize([], "9.6.0")).toEqual({
      valid: true,
      errorCount: 0,
      warningCount: 0,
      issues: [],
      muiVersion: "9.6.0",
    });
  });

  it("FR-012-2 finalize reproduces the sorted expected files", () => {
    for (const file of ["tests/fixtures/code/known-bad.expected.json", "tests/fixtures/code/parse-error.expected.json"]) {
      const expected = ValidationResult.parse(readJson(file));
      expect(finalize(expected.issues, expected.muiVersion)).toEqual(expected);
    }
  });
});
