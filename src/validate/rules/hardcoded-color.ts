import type { JSXAttribute, JSXOpeningElement, Node } from "@babel/types";
import { colorFix, firstColorMatch } from "../color.js";
import type { Rule } from "../index.js";
import { literalString, visitStyleProperties } from "../style.js";

// specs/06 §8.1 item 2: color attributes checked on elements resolved to MUI.
const COLOR_ATTRIBUTES = new Set([
  "color",
  "bgcolor",
  "backgroundColor",
  "borderColor",
]);
const STYLE_ATTRIBUTES = new Set(["sx", "style"]);

// specs/06 §8: one warning per literal string that contains a color match.
export const hardcodedColor: Rule = {
  name: "hardcoded-color",
  visitors: ({ data, resolve, report }) => {
    const check = (
      literal: Node | null | undefined,
      text: string | undefined,
    ): void => {
      if (!literal || text === undefined) return;
      const match = firstColorMatch(text);
      const loc = literal.loc?.start;
      if (match === undefined || !loc) return;
      const fix = colorFix(match, data.indexes.paletteRgb);
      report({
        rule: "hardcoded-color",
        severity: "warning",
        line: loc.line,
        column: loc.column + 1,
        message: `Hard-coded color '${match}'. Use a theme palette token.`,
        ...(fix === undefined ? {} : { fix }),
      });
    };

    return {
      JSXAttribute: [
        (node) => {
          const attribute = node as JSXAttribute;
          if (attribute.name.type !== "JSXIdentifier") return;
          if (STYLE_ATTRIBUTES.has(attribute.name.name)) {
            visitStyleProperties(attribute.value, (property) => {
              forEachStyleValue(property.value, (value) =>
                check(value, literalString(value)),
              );
            });
          }
        },
      ],
      JSXOpeningElement: [
        (node) => {
          const element = node as JSXOpeningElement;
          if (resolve(element.name)?.kind !== "mui") return;
          for (const attribute of element.attributes) {
            if (
              attribute.type !== "JSXAttribute" ||
              attribute.name.type !== "JSXIdentifier"
            )
              continue;
            if (!COLOR_ATTRIBUTES.has(attribute.name.name)) continue;
            const value = attribute.value;
            const literal =
              value?.type === "JSXExpressionContainer"
                ? value.expression
                : value;
            check(literal, literalString(value));
          }
        },
      ],
    };
  },
};

// specs/06 §8.1 item 1 and §8.2: calls `visit` with each node reached from a style property
// value through array elements and both branches of conditional and logical expressions.
// `check` reports only literal strings; nested objects' properties are visited separately.
function forEachStyleValue(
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
