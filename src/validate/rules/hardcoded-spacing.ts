import type { JSXAttribute, JSXOpeningElement, Node } from "@babel/types";
import type { Rule } from "../index.js";
import { hasNonZeroPx, pxNumbers, spacingFix } from "../spacing.js";
import { forEachStyleValue, literalString, visitStyleProperties } from "../style.js";

// specs/06 §9.1: spacing keys.
const SPACING_KEYS = new Set([
  "m", "mt", "mr", "mb", "ml", "mx", "my",
  "p", "pt", "pr", "pb", "pl", "px", "py",
  "margin", "marginTop", "marginRight", "marginBottom", "marginLeft",
  "marginX", "marginY", "marginInline", "marginInlineStart", "marginInlineEnd",
  "marginBlock", "marginBlockStart", "marginBlockEnd",
  "padding", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft",
  "paddingX", "paddingY", "paddingInline", "paddingInlineStart", "paddingInlineEnd",
  "paddingBlock", "paddingBlockStart", "paddingBlockEnd",
  "gap", "rowGap", "columnGap",
]);
const STYLE_ATTRIBUTES = new Set(["sx", "style"]);

// specs/06 §9: one warning per literal that holds a non-zero px value, or a non-zero number in style.
export const hardcodedSpacing: Rule = {
  name: "hardcoded-spacing",
  visitors: ({ resolve, report }) => {
    const flagged = new WeakSet<Node>();
    const flag = (node: Node, text: string, pxValues: number[]): void => {
      if (flagged.has(node)) return;
      flagged.add(node);
      const loc = node.loc?.start;
      if (!loc) return;
      report({
        rule: "hardcoded-spacing",
        severity: "warning",
        line: loc.line,
        column: loc.column + 1,
        message: `Hard-coded spacing '${text}'. Use theme spacing.`,
        fix: spacingFix(pxValues),
      });
    };
    // A literal is reported when it is a string with a non-zero px value, or (style only) a number other than 0.
    const inspect = (node: Node, numbers: boolean): void => {
      if (numbers && node.type === "NumericLiteral") {
        if (node.value !== 0) flag(node, String(node.value), [node.value]);
        return;
      }
      const text = literalString(node);
      if (text === undefined || !hasNonZeroPx(text)) return;
      flag(node, text, pxNumbers(text));
    };
    // specs/06 §9.2: the value itself, or each property value of a responsive object.
    const inspectValue = (value: Node | null | undefined, numbers: boolean): void => {
      if (!value) return;
      forEachStyleValue(value, (node) => {
        if (node.type !== "ObjectExpression") return inspect(node, numbers);
        // One level only: a nested object inside a responsive value is not inspected.
        for (const property of node.properties) {
          if (property.type !== "ObjectProperty") continue;
          forEachStyleValue(property.value, (leaf) => {
            if (leaf.type !== "ObjectExpression") inspect(leaf, numbers);
          });
        }
      });
    };

    return {
      JSXAttribute: [
        (node) => {
          const attribute = node as JSXAttribute;
          if (attribute.name.type !== "JSXIdentifier") return;
          if (!STYLE_ATTRIBUTES.has(attribute.name.name)) return;
          const numbers = attribute.name.name === "style";
          visitStyleProperties(attribute.value, (property) => {
            if (SPACING_KEYS.has(property.key)) inspectValue(property.value, numbers);
          });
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
            const name = attribute.name.name;
            if (!SPACING_KEYS.has(name) && name !== "spacing") continue;
            const value = attribute.value;
            const literal =
              value?.type === "JSXExpressionContainer" ? value.expression : value;
            if (literal) inspect(literal, false);
          }
        },
      ],
    };
  },
};
