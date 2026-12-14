import { parse } from "@babel/parser";
import type { Node } from "@babel/types";
import { describe, expect, it } from "vitest";
import { literalString, visitStyleProperties } from "../../../src/validate/style.js";

// Returns the value node of the first attribute of `<Box ... />` in `code`.
function attributeValue(code: string): Node | null | undefined {
  const ast = parse(`<Box ${code} />;`, { sourceType: "module", plugins: ["jsx"] });
  const statement = ast.program.body[0];
  if (statement?.type !== "ExpressionStatement" || statement.expression.type !== "JSXElement") {
    throw new Error("expected a JSX element");
  }
  const attribute = statement.expression.openingElement.attributes[0];
  if (attribute?.type !== "JSXAttribute") throw new Error("expected an attribute");
  return attribute.value;
}

function collect(code: string): string[] {
  const out: string[] = [];
  visitStyleProperties(attributeValue(code), (property) => {
    out.push(`${property.key}:${property.value.type}`);
  });
  return out;
}

describe("FR-013-3 style traversal covers every specs/06 §8.1 form", () => {
  it("FR-013-3 sx object literal visits its properties", () => {
    expect(collect("sx={{ color: 'red', p: 2 }}")).toEqual(["color:StringLiteral", "p:NumericLiteral"]);
  });

  it("FR-013-3 sx array of objects visits each object", () => {
    expect(collect("sx={[{ color: 'red' }, { m: 1 }]}")).toEqual(["color:StringLiteral", "m:NumericLiteral"]);
  });

  it("FR-013-3 sx arrow function with expression body visits the returned object", () => {
    expect(collect("sx={(t) => ({ color: t.palette.primary.main })}")).toEqual([
      "color:MemberExpression",
    ]);
  });

  it("FR-013-3 sx arrow function with block body visits the returned object", () => {
    expect(collect("sx={(t) => { return { color: 'red' }; }}")).toEqual(["color:StringLiteral"]);
  });

  it("FR-013-3 sx visits nested selector objects", () => {
    expect(collect("sx={{ '&:hover': { color: 'red' } }}")).toEqual([
      "&:hover:ObjectExpression",
      "color:StringLiteral",
    ]);
  });

  it("FR-013-3 sx visits responsive breakpoint objects", () => {
    expect(collect("sx={{ p: { xs: 1, md: 2 } }}")).toEqual([
      "p:ObjectExpression",
      "xs:NumericLiteral",
      "md:NumericLiteral",
    ]);
  });

  it("FR-013-3 sx visits both branches of a conditional", () => {
    expect(collect("sx={c ? { color: 'red' } : { color: 'blue' }}")).toEqual([
      "color:StringLiteral",
      "color:StringLiteral",
    ]);
  });

  it("FR-013-3 sx visits the object of a logical and", () => {
    expect(collect("sx={c && { color: 'red' }}")).toEqual(["color:StringLiteral"]);
  });

  it("FR-013-3 sx visits both sides of a logical or", () => {
    expect(collect("sx={a || { color: 'red' }}")).toEqual(["color:StringLiteral"]);
  });

  it("FR-013-3 identifiers, member expressions and calls visit nothing", () => {
    expect(collect("sx={styles}")).toEqual([]);
    expect(collect("sx={theme.sx}")).toEqual([]);
    expect(collect("sx={makeSx()}")).toEqual([]);
  });

  it("FR-013-3 spread properties and computed keys are not visited", () => {
    expect(collect("sx={{ ...base, [k]: 'red', color: 'blue' }}")).toEqual(["color:StringLiteral"]);
  });

  it("FR-013-3 a bare expression container and a missing value visit nothing", () => {
    expect(collect("sx='red'")).toEqual([]);
    expect(collect("sx")).toEqual([]);
    expect(() => visitStyleProperties(undefined, () => undefined)).not.toThrow();
    visitStyleProperties(null, () => {
      throw new Error("must not be called");
    });
  });

  it("FR-013-3 arrow block body without a return visits nothing", () => {
    expect(collect("sx={(t) => { const x = 1; }}")).toEqual([]);
  });

  it("FR-013-3 string-keyed properties use the string value as key", () => {
    expect(collect("style={{ 'marginTop': 8 }}")).toEqual(["marginTop:NumericLiteral"]);
  });
});

describe("FR-013-4 literal string helper", () => {
  it("FR-013-4 literal string helper returns the text of a string attribute value", () => {
    expect(literalString(attributeValue("variant=\"x\""))).toBe("x");
  });

  it("FR-013-4 literal string helper returns the text of a string in braces", () => {
    expect(literalString(attributeValue("variant={'x'}"))).toBe("x");
  });

  it("FR-013-4 literal string helper returns the text of a template literal without expressions", () => {
    expect(literalString(attributeValue("variant={`x`}"))).toBe("x");
  });

  it("FR-013-4 literal string helper returns nothing for templates with expressions, identifiers and numbers", () => {
    expect(literalString(attributeValue("variant={`${a}`}"))).toBeUndefined();
    expect(literalString(attributeValue("variant={a}"))).toBeUndefined();
    expect(literalString(attributeValue("variant={1}"))).toBeUndefined();
    expect(literalString(undefined)).toBeUndefined();
    expect(literalString(null)).toBeUndefined();
  });
});
