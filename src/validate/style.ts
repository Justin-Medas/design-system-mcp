import type { Node } from "@babel/types";

export interface StyleProperty {
  // Identifier name or string literal value of a non-computed object key.
  key: string;
  // The property's value node.
  value: Node;
}

// specs/06 §1: a StringLiteral, or a TemplateLiteral with no expressions, either
// directly or inside a JSXExpressionContainer. Returns its text, else undefined.
export function literalString(node: Node | null | undefined): string | undefined {
  if (!node) return undefined;
  if (node.type === "JSXExpressionContainer") return literalString(node.expression);
  if (node.type === "StringLiteral") return node.value;
  if (node.type === "TemplateLiteral" && node.expressions.length === 0) {
    return node.quasis[0]?.value.cooked ?? undefined;
  }
  return undefined;
}

// specs/06 §8.1 item 1: calls `visit` for every object property inside the value
// of an sx or style attribute, including nested objects and arrays, and both
// branches of conditional and logical expressions.
export function visitStyleProperties(
  attributeValue: Node | null | undefined,
  visit: (property: StyleProperty) => void,
): void {
  visitValue(attributeValue, visit);
}

function visitValue(node: Node | null | undefined, visit: (property: StyleProperty) => void): void {
  if (!node) return;
  switch (node.type) {
    case "JSXExpressionContainer":
      visitValue(node.expression, visit);
      return;
    case "ObjectExpression":
      for (const property of node.properties) {
        if (property.type !== "ObjectProperty" || property.computed) continue;
        const key = propertyKey(property.key);
        if (key === undefined) continue;
        visit({ key, value: property.value });
        visitValue(property.value, visit);
      }
      return;
    case "ArrayExpression":
      for (const element of node.elements) visitValue(element, visit);
      return;
    case "ConditionalExpression":
      visitValue(node.consequent, visit);
      visitValue(node.alternate, visit);
      return;
    case "LogicalExpression":
      visitValue(node.left, visit);
      visitValue(node.right, visit);
      return;
    case "ArrowFunctionExpression":
      if (node.body.type === "BlockStatement") {
        for (const statement of node.body.body) {
          if (statement.type === "ReturnStatement") visitValue(statement.argument, visit);
        }
      } else {
        visitValue(node.body, visit);
      }
      return;
    default:
      return;
  }
}

function propertyKey(key: Node): string | undefined {
  if (key.type === "Identifier") return key.name;
  if (key.type === "StringLiteral") return key.value;
  return undefined;
}

// specs/06 §8.1 item 1 and §8.2: calls `visit` with each node reached from a style property
// value through array elements and both branches of conditional and logical expressions.
// `check` reports only literal strings; nested objects' properties are visited separately.
export function forEachStyleValue(
  node: Node | null,
  visit: (value: Node) => void,
): void {
  if (node === null) return; // an array hole: [, '#fff']
  switch (node.type) {
    case "ArrayExpression":
      for (const element of node.elements) forEachStyleValue(element, visit);
      return;
    case "ConditionalExpression":
      forEachStyleValue(node.consequent, visit);
      forEachStyleValue(node.alternate, visit);
      return;
    case "LogicalExpression":
      forEachStyleValue(node.left, visit);
      forEachStyleValue(node.right, visit);
      return;
    default:
      visit(node);
  }
}
