import { z } from "zod";

// Rule names and their fixed severities (specs/01 §8).
export const RULE_SEVERITIES = {
  "parse-error": "error",
  "unknown-component": "error",
  "unknown-prop": "error",
  "invalid-variant": "error",
  "hardcoded-color": "warning",
  "hardcoded-spacing": "warning",
  "a11y-missing-label": "error",
  "a11y-icon-button-label": "error",
} as const;

export type Rule = keyof typeof RULE_SEVERITIES;
export type Severity = (typeof RULE_SEVERITIES)[Rule];

export const Rule = z.enum(Object.keys(RULE_SEVERITIES) as [Rule, ...Rule[]]);
export const Severity = z.enum(["error", "warning"]);

export const Issue = z
  .object({
    rule: Rule,
    severity: Severity,
    line: z.number().int().min(1),
    column: z.number().int().min(1),
    message: z.string(),
    fix: z.string().optional(),
  })
  .superRefine((issue, ctx) => {
    if (issue.severity !== RULE_SEVERITIES[issue.rule]) {
      ctx.addIssue({
        code: "custom",
        path: ["severity"],
        message: `rule '${issue.rule}' must have severity '${RULE_SEVERITIES[issue.rule]}'`,
      });
    }
  });

export type Issue = z.infer<typeof Issue>;

export const ValidationResult = z
  .object({
    valid: z.boolean(),
    errorCount: z.number().int().min(0),
    warningCount: z.number().int().min(0),
    issues: z.array(Issue),
    muiVersion: z.string(),
  })
  .superRefine((result, ctx) => {
    const errors = result.issues.filter((i) => i.severity === "error").length;
    const warnings = result.issues.filter((i) => i.severity === "warning").length;
    if (result.errorCount !== errors) {
      ctx.addIssue({ code: "custom", path: ["errorCount"], message: "errorCount does not match issues" });
    }
    if (result.warningCount !== warnings) {
      ctx.addIssue({ code: "custom", path: ["warningCount"], message: "warningCount does not match issues" });
    }
    if (result.valid !== (result.errorCount === 0)) {
      ctx.addIssue({ code: "custom", path: ["valid"], message: "valid must equal (errorCount === 0)" });
    }
  });

export type ValidationResult = z.infer<typeof ValidationResult>;

function compareText(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

// Drops exact duplicates (same rule, line and column; the first wins), sorts by
// line, column, then rule in code-point order, and computes the counts.
export function finalize(issues: readonly Issue[], muiVersion: string): ValidationResult {
  const seen = new Set<string>();
  const unique: Issue[] = [];
  for (const issue of issues) {
    const key = `${issue.rule}\u0000${issue.line}\u0000${issue.column}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(issue);
  }
  unique.sort(
    (a, b) => a.line - b.line || a.column - b.column || compareText(a.rule, b.rule),
  );
  const errorCount = unique.filter((i) => i.severity === "error").length;
  const warningCount = unique.filter((i) => i.severity === "warning").length;
  return { valid: errorCount === 0, errorCount, warningCount, issues: unique, muiVersion };
}
