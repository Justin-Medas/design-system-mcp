import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { loadData } from "../../../src/data/load.js";
import type { Issue } from "../../../src/validate/issues.js";
import { validate, type Rule } from "../../../src/validate/index.js";

const data = loadData(resolve("tests/fixtures/data"));

describe("FR-040-3 validate runs the pipeline with the rule list", () => {
  it("AC-VC-3 parse-error.tsx gives exactly one parse-error issue and does not throw", () => {
    const code = readFileSync("tests/fixtures/code/parse-error.tsx", "utf8");
    const expected = JSON.parse(readFileSync("tests/fixtures/code/parse-error.expected.json", "utf8")) as unknown;
    const result = validate(code, data);
    expect(result.issues).toHaveLength(1);
    expect(result).toEqual(expected);
  });

  it("FR-040-3 the default rule list is empty, so valid code has no issues", () => {
    expect(validate("<Button />", data)).toEqual({
      valid: true, errorCount: 0, warningCount: 0, issues: [], muiVersion: "9.6.0",
    });
  });

  it("FR-040-3 a rule that throws is not caught", () => {
    const throwing: Rule = {
      name: "throwing",
      visitors: () => {
        throw new Error("boom");
      },
    };
    expect(() => validate("<Button />", data, [throwing])).toThrow("boom");
  });

  it("FR-040-3 stub rule issues are deduplicated and sorted, and counted", () => {
    const stub: Rule = {
      name: "stub",
      visitors: ({ report }) => ({
        JSXOpeningElement: [
          (node) => {
            if (node.type !== "JSXOpeningElement" || !node.loc) return;
            const { line, column } = node.loc.start;
            report({ rule: "unknown-component", severity: "error", line, column: column + 1, message: "stub" });
            report({ rule: "hardcoded-color", severity: "warning", line: 1, column: 1, message: "stub" });
          },
        ],
      }),
    };
    const result = validate("<Box>\n  <Button />\n</Box>", data, [stub]);
    const expected: Issue[] = [
      { rule: "hardcoded-color", severity: "warning", line: 1, column: 1, message: "stub" },
      { rule: "unknown-component", severity: "error", line: 1, column: 1, message: "stub" },
      { rule: "unknown-component", severity: "error", line: 2, column: 3, message: "stub" },
    ];
    expect(result).toEqual({
      valid: false, errorCount: 2, warningCount: 1, issues: expected, muiVersion: "9.6.0",
    });
  });

  it("FR-040-3 rules receive element resolution from the bindings", () => {
    const probe: Rule = {
      name: "probe",
      visitors: ({ resolve, report }) => ({
        JSXOpeningElement: [
          (node) => {
            if (node.type !== "JSXOpeningElement" || !node.loc) return;
            const found = resolve(node.name);
            const { line, column } = node.loc.start;
            report({
              rule: "unknown-component", severity: "error", line, column: column + 1,
              message: `resolved:${found ? found.name : "none"}`,
            });
          },
        ],
      }),
    };
    const result = validate("import { Button } from '@mui/material';\n<Button />;\n<Buton />;\n", data, [probe]);
    expect(result.issues).toEqual([
      { rule: "unknown-component", severity: "error", line: 2, column: 1, message: "resolved:Button" },
      { rule: "unknown-component", severity: "error", line: 3, column: 1, message: "resolved:none" },
    ]);
  });
});
