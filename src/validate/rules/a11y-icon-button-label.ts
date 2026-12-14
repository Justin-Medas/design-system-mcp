import type { JSXElement, JSXOpeningElement, Node } from "@babel/types";
import type { Rule, RuleContext } from "../index.js";
import { literalString } from "../style.js";
import { findAttribute, hasSpread, isNamingValue } from "./a11y-shared.js";

// specs/06 §11: an IconButton needs an accessible name.
export const a11yIconButtonLabel: Rule = {
  name: "a11y-icon-button-label",
  visitors: ({ resolve, report }: RuleContext) => ({
    JSXOpeningElement: [
      (node, ancestors) => {
        const element = node as JSXOpeningElement;
        const target = resolve(element.name);
        if (target?.kind !== "mui" || target.name !== "IconButton") return;
        if (hasSpread(element)) return;
        // Item 2 and item 3.
        if (["aria-label", "aria-labelledby", "title"].some((name) => isNamingValue(findAttribute(element, name)))) return;
        const self = ancestors[ancestors.length - 1];
        if (self?.type !== "JSXElement") return;
        // Item 4.
        if (isOnlyChildOfNamedTooltip(self, ancestors[ancestors.length - 2], resolve)) return;
        // Item 5.
        if (self.children.some(isNamingChild)) return;
        const loc = element.loc?.start;
        if (!loc) return;
        report({
          rule: "a11y-icon-button-label",
          severity: "error",
          line: loc.line,
          column: loc.column + 1,
          message: "IconButton has no accessible name.",
          fix: 'Add aria-label describing the action, for example aria-label="Delete transaction", or wrap it in a Tooltip with a title.',
        });
      },
    ],
  }),
};

// specs/06 §11 item 4: the only child element of a Tooltip (whitespace-only text ignored) whose title is named.
function isOnlyChildOfNamedTooltip(self: JSXElement, parent: Node | undefined, resolve: RuleContext["resolve"]): boolean {
  if (parent?.type !== "JSXElement") return false;
  const meaningful = parent.children.filter((child) => !(child.type === "JSXText" && child.value.trim() === ""));
  if (meaningful.length !== 1 || meaningful[0] !== self) return false;
  const tooltip = resolve(parent.openingElement.name);
  if (tooltip?.kind !== "mui" || tooltip.name !== "Tooltip") return false;
  return isNamingValue(findAttribute(parent.openingElement, "title"));
}

// specs/06 §11 item 5: non-whitespace text, or a non-empty literal string in braces.
function isNamingChild(child: JSXElement["children"][number]): boolean {
  if (child.type === "JSXText") return child.value.trim() !== "";
  if (child.type === "JSXExpressionContainer") {
    const text = literalString(child);
    return text !== undefined && text.length > 0;
  }
  return false;
}
