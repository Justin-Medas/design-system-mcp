import { parse as babelParse } from "@babel/parser";
import type { File } from "@babel/types";
import type { Issue } from "./issues.js";

export type ParseResult = { ok: true; ast: File } | { ok: false; issue: Issue };

// specs/06 §3: parse as a module with JSX and TypeScript, no error recovery.
// Never throws: any failure becomes one parse-error issue.
export function parse(code: string): ParseResult {
  try {
    const ast = babelParse(code, {
      sourceType: "module",
      plugins: ["jsx", "typescript"],
      errorRecovery: false,
    });
    return { ok: true, ast };
  } catch (error) {
    const err = error as { message?: unknown; loc?: { line: number; column: number } };
    const rawMessage = typeof err.message === "string" ? err.message : "parse failed";
    const message = rawMessage.replace(/\s\(\d+:\d+\)$/, "");
    const loc = err.loc;
    const issue: Issue = {
      rule: "parse-error",
      severity: "error",
      line: loc ? loc.line : 1,
      column: loc ? loc.column + 1 : 1,
      message,
    };
    return { ok: false, issue };
  }
}
