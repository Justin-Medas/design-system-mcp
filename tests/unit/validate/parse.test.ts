import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as fc from "fast-check";
import { parse } from "../../../src/validate/parse.js";

const PARSE_ERROR_FIXTURE = "tests/fixtures/code/parse-error.tsx";

describe("FR-013-1 parse returns an AST or one parse-error issue and never throws", () => {
  it("FR-013-1 parse returns an AST for a TSX module", () => {
    const result = parse('import { Button } from "@mui/material";\nexport const A = () => <Button>Go</Button>;\n');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.ast.type).toBe("File");
    expect(result.ast.program.body.map((s) => s.type)).toEqual(["ImportDeclaration", "ExportNamedDeclaration"]);
  });

  it("FR-013-1 parse returns an AST for a bare JSX expression", () => {
    const result = parse("<Button>Go</Button>");
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const statement = result.ast.program.body[0];
    expect(statement?.type).toBe("ExpressionStatement");
    expect(statement?.type === "ExpressionStatement" && statement.expression.type).toBe("JSXElement");
  });

  it("FR-013-1 parse-error fixture yields one parse-error issue with the specs/06 §3 position and message", () => {
    const code = readFileSync(PARSE_ERROR_FIXTURE, "utf8");
    expect(parse(code)).toEqual({
      ok: false,
      issue: {
        rule: "parse-error",
        severity: "error",
        line: 1,
        column: 32,
        message: "Expected corresponding JSX closing tag for <Button>.",
      },
    });
  });

  it("FR-013-1 two sibling root elements yield one parse-error issue", () => {
    expect(parse("<A/><B/>")).toEqual({
      ok: false,
      issue: {
        rule: "parse-error",
        severity: "error",
        line: 1,
        column: 5,
        message: "Adjacent JSX elements must be wrapped in an enclosing tag. Did you want a JSX fragment <>...</>?",
      },
    });
  });

  it("FR-013-1 unclosed tag yields one parse-error issue with the message without location", () => {
    expect(parse('<Button variant="x"')).toEqual({
      ok: false,
      issue: { rule: "parse-error", severity: "error", line: 1, column: 20, message: "Unexpected token" },
    });
  });

  it("FR-013-1 position is on the reported line for multi-line input", () => {
    const result = parse("const a = 1;\nconst b = <Button>\n");
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.issue).toEqual({
      rule: "parse-error",
      severity: "error",
      line: 2,
      column: 19,
      message: "Unterminated JSX contents.",
    });
  });

  it("FR-013-1 parse never throws for arbitrary strings", async () => {
    await fc.assert(
      fc.property(fc.string(), (code) => {
        const result = parse(code);
        if (result.ok) {
          expect(result.ast.type).toBe("File");
        } else {
          expect(result.issue.rule).toBe("parse-error");
          expect(result.issue.severity).toBe("error");
          expect(result.issue.line).toBeGreaterThanOrEqual(1);
          expect(result.issue.column).toBeGreaterThanOrEqual(1);
        }
      }),
      { numRuns: 500 },
    );
  });
});
