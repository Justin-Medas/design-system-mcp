import { parse } from "@babel/parser";
import * as t from "@babel/types";

export interface ExampleViolation {
  rule: 1 | 2 | 3 | 7;
  message: string;
}

export interface ExampleCheckOptions {
  exportName: string;
  maxLines: number;
}

function parseModule(code: string): t.File {
  return parse(code, { sourceType: "module", plugins: ["jsx", "typescript"], errorRecovery: false });
}

/** Visits every node in source order using the Babel visitor keys. */
function walk(node: t.Node, visit: (node: t.Node) => void): void {
  visit(node);
  const keys: readonly string[] = t.VISITOR_KEYS[node.type] ?? [];
  for (const key of keys) {
    const child = (node as unknown as Record<string, unknown>)[key];
    const children = Array.isArray(child) ? child : [child];
    for (const item of children) {
      if (item && typeof item === "object" && typeof (item as { type?: unknown }).type === "string") {
        walk(item as t.Node, visit);
      }
    }
  }
}

/** Capitalized named (non-type) imports from "@mui/material", sorted and unique. */
export function muiNamedImports(code: string): string[] {
  const names = new Set<string>();
  for (const statement of parseModule(code).program.body) {
    if (!t.isImportDeclaration(statement)) continue;
    if (statement.source.value !== "@mui/material" || statement.importKind === "type") continue;
    for (const specifier of statement.specifiers) {
      if (!t.isImportSpecifier(specifier) || specifier.importKind === "type") continue;
      const imported = t.isIdentifier(specifier.imported) ? specifier.imported.name : specifier.imported.value;
      if (/^[A-Z]/.test(imported)) names.add(imported);
    }
  }
  return [...names].sort();
}

/** Checks the module rules of 09 §3 (rules 1, 2, 3 and 7) and returns every violation in source order. */
export function checkExampleModule(code: string, options: ExampleCheckOptions): ExampleViolation[] {
  const { exportName, maxLines } = options;
  const ast = parseModule(code);
  const violations: ExampleViolation[] = [];

  // Rule 1: default export is a function component named exportName.
  const defaultExport = ast.program.body.find((statement) => t.isExportDefaultDeclaration(statement));
  const isNamedFunction =
    defaultExport !== undefined &&
    t.isExportDefaultDeclaration(defaultExport) &&
    t.isFunctionDeclaration(defaultExport.declaration) &&
    defaultExport.declaration.id?.name === exportName;
  if (!isNamedFunction) {
    violations.push({ rule: 1, message: `default export must be a function component named ${exportName}` });
  }

  // Rule 2: imports come only from react, @mui/material (named) and @mui/icons-material/<Icon> (default).
  for (const statement of ast.program.body) {
    if (!t.isImportDeclaration(statement)) continue;
    const source = statement.source.value;
    if (source === "react") continue;
    if (source === "@mui/material") {
      if (statement.specifiers.some((specifier) => !t.isImportSpecifier(specifier))) {
        violations.push({ rule: 2, message: `default import from "@mui/material" is not allowed; use named imports` });
      }
    } else if (/^@mui\/icons-material\/[^/]+$/.test(source)) {
      if (statement.specifiers.some((specifier) => !t.isImportDefaultSpecifier(specifier))) {
        violations.push({
          rule: 2,
          message: `named import from "${source}" is not allowed; use a default import`,
        });
      }
    } else {
      violations.push({ rule: 2, message: `import from "${source}" is not allowed` });
    }
  }

  // Rule 3: no fetch, Date.now(), argument-less new Date() or Math.random().
  walk(ast.program, (node) => {
    if (t.isCallExpression(node)) {
      const callee = node.callee;
      if (t.isIdentifier(callee, { name: "fetch" })) {
        violations.push({ rule: 3, message: "fetch() is not allowed" });
      } else if (
        t.isMemberExpression(callee) &&
        !callee.computed &&
        t.isIdentifier(callee.object, { name: "Date" }) &&
        t.isIdentifier(callee.property, { name: "now" })
      ) {
        violations.push({ rule: 3, message: "Date.now() is not allowed" });
      } else if (
        t.isMemberExpression(callee) &&
        !callee.computed &&
        t.isIdentifier(callee.object, { name: "Math" }) &&
        t.isIdentifier(callee.property, { name: "random" })
      ) {
        violations.push({ rule: 3, message: "Math.random() is not allowed" });
      }
    } else if (t.isNewExpression(node) && t.isIdentifier(node.callee, { name: "Date" }) && node.arguments.length === 0) {
      violations.push({ rule: 3, message: "new Date() without arguments is not allowed" });
    }
  });

  // Rule 7: at most maxLines lines (a single trailing newline does not count as a line).
  const lineCount = code.replace(/\n$/, "").split("\n").length;
  if (lineCount > maxLines) {
    violations.push({ rule: 7, message: `module has ${lineCount} lines; maximum is ${maxLines}` });
  }

  return violations;
}
