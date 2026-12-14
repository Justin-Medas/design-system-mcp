import type { JSXAttribute, JSXOpeningElement } from "@babel/types";
import { didYouMean } from "../../search/did-you-mean.js";
import type { Rule } from "../index.js";

// specs/06 §7: a literal string value that is not one of the prop's allowed values.
export const invalidVariant: Rule = {
  name: "invalid-variant",
  visitors: ({ data, resolve, report }) => ({
    JSXOpeningElement: [
      (node) => {
        const element = node as JSXOpeningElement;
        const target = resolve(element.name);
        if (target?.kind !== "mui" || !target.curated) return;
        const component = target.name;
        const props = data.indexes.propsByComponent.get(component);
        if (!props) return;

        for (const attribute of element.attributes) {
          if (attribute.type !== "JSXAttribute" || attribute.name.type !== "JSXIdentifier") continue;
          const propName = attribute.name.name;
          const values = props.get(propName)?.values;
          if (!values) continue;
          const literal = literalValue(attribute);
          if (literal === undefined || values.includes(literal.value)) continue;

          const { value, loc } = literal;
          const best = didYouMean(value, values, 1)[0];
          report({
            rule: "invalid-variant",
            severity: "error",
            line: loc.line,
            column: loc.column + 1,
            message: `'${value}' is not a valid value for ${component} prop '${propName}'. Allowed: ${values.join(", ")}.`,
            fix: best === undefined ? `Use one of: ${values.join(", ")}.` : `Use '${best}'.`,
          });
        }
      },
    ],
  }),
};

// specs/06 §1: a string literal, a template literal without expressions, directly or inside {}.
function literalValue(attribute: JSXAttribute): { value: string; loc: { line: number; column: number } } | undefined {
  const value = attribute.value;
  if (!value) return undefined;
  const expression = value.type === "JSXExpressionContainer" ? value.expression : value;
  const loc = expression.loc?.start;
  if (!loc) return undefined;
  if (expression.type === "StringLiteral") return { value: expression.value, loc };
  if (expression.type === "TemplateLiteral" && expression.expressions.length === 0) {
    const cooked = expression.quasis[0]?.value.cooked;
    return cooked === undefined || cooked === null ? undefined : { value: cooked, loc };
  }
  return undefined;
}

