import { parse } from "@babel/parser";
import type { Node } from "@babel/types";
import { describe, expect, it } from "vitest";
import { walk } from "../../../src/validate/walk.js";

const CODE = "const a = <Button variant=\"text\">{b}</Button>;";

describe("FR-013-2 walker visits each node once with ancestors", () => {
  it("FR-013-2 walker visits each node once with ancestors", () => {
    const ast = parse(CODE, { sourceType: "module", plugins: ["jsx"] });
    const seen: string[] = [];
    const ancestorsSeen: string[] = [];
    const all: Node[] = [];
    walk(ast.program, {
      Identifier: [(node, ancestors) => {
        seen.push(node.type === "Identifier" ? node.name : "");
        ancestorsSeen.push(ancestors.map((a) => a.type).join(">"));
      }],
      JSXElement: [(node) => all.push(node)],
    });
    expect(seen).toEqual(["a", "b"]);
    expect(ancestorsSeen).toEqual([
      "Program>VariableDeclaration>VariableDeclarator",
      "Program>VariableDeclaration>VariableDeclarator>JSXElement>JSXExpressionContainer",
    ]);
    expect(all.length).toBe(1);
    expect(all[0]?.type).toBe("JSXElement");
  });

  it("FR-013-2 walker runs every visitor for a node type in registration order", () => {
    const ast = parse("a;", { sourceType: "module" });
    const calls: string[] = [];
    walk(ast.program, {
      ExpressionStatement: [() => calls.push("first"), () => calls.push("second")],
    });
    expect(calls).toEqual(["first", "second"]);
  });

  it("FR-013-2 walker visits each node exactly once in document order", () => {
    const ast = parse(CODE, { sourceType: "module", plugins: ["jsx"] });
    const types: string[] = [];
    walk(ast, {
      Program: [() => types.push("Program")],
      VariableDeclaration: [() => types.push("VariableDeclaration")],
    });
    walk(ast, { ExpressionStatement: [() => types.push("never")] });
    expect(types).toEqual(["Program", "VariableDeclaration"]);
  });

  it("FR-013-2 walker counts every reachable node once", () => {
    const ast = parse(CODE, { sourceType: "module", plugins: ["jsx"] });
    let count = 0;
    const all: Record<string, number> = {};
    walk(ast, {
      File: [() => count++],
    });
    const counter = (node: Node) => {
      all[node.type] = (all[node.type] ?? 0) + 1;
    };
    walk(ast, {
      Identifier: [counter],
      JSXElement: [counter],
      JSXOpeningElement: [counter],
      JSXClosingElement: [counter],
      JSXAttribute: [counter],
      JSXExpressionContainer: [counter],
      StringLiteral: [counter],
      VariableDeclaration: [counter],
      VariableDeclarator: [counter],
      JSXIdentifier: [counter],
    });
    expect(count).toBe(1);
    expect(all).toEqual({
      Identifier: 2,
      VariableDeclaration: 1,
      VariableDeclarator: 1,
      JSXElement: 1,
      JSXOpeningElement: 1,
      JSXClosingElement: 1,
      JSXIdentifier: 3,
      JSXAttribute: 1,
      StringLiteral: 1,
      JSXExpressionContainer: 1,
    });
  });
});
