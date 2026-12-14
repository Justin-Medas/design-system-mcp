import type { JSXOpeningElement, Node, ObjectExpression } from "@babel/types";
import type { ElementName } from "../bindings.js";
import type { Rule, RuleContext } from "../index.js";
import { literalString } from "../style.js";
import { walk } from "../walk.js";
import { findAttribute, hasSpread, isNamingValue } from "./a11y-shared.js";

// specs/06 §10.1 resolved MUI components that take a label.
const MUI_CHECKED = new Set([
  "TextField",
  "Select",
  "NativeSelect",
  "Checkbox",
  "Radio",
  "Switch",
  "Slider",
  "Input",
  "OutlinedInput",
  "FilledInput",
  "InputBase",
]);
// specs/06 §10.1 intrinsic elements that take a label.
const INTRINSIC_CHECKED = new Set(["input", "select", "textarea"]);
// specs/06 §10.1: input types that need no label.
const UNLABELED_INPUT_TYPES = new Set(["hidden", "submit", "button", "reset", "image"]);
const CONTROL_TYPES = new Set(["Checkbox", "Radio", "Switch"]);
const PROPS_ATTRIBUTES = new Set(["inputProps", "InputProps", "slotProps"]);
const ARIA_LABEL_KEYS = new Set(["aria-label", "aria-labelledby"]);

// specs/06 §10: every checked element needs an accessible label.
export const a11yMissingLabel: Rule = {
  name: "a11y-missing-label",
  visitors: ({ resolve, report }: RuleContext) => ({
    JSXOpeningElement: [
      (node, ancestors) => {
        const element = node as JSXOpeningElement;
        const target = resolve(element.name);
        if (!target || !isChecked(target)) return;
        if (hasSpread(element)) return;
        if (target.kind === "intrinsic" && target.name === "input") {
          const type = literalString(findAttribute(element, "type")?.value);
          if (type !== undefined && UNLABELED_INPUT_TYPES.has(type)) return;
        }
        if (isLabeled(element, target, ancestors, resolve, ancestors[0] ?? node)) return;
        const loc = element.loc?.start;
        if (!loc) return;
        report({
          rule: "a11y-missing-label",
          severity: "error",
          line: loc.line,
          column: loc.column + 1,
          message: `${target.name} has no accessible label.`,
          fix: fixFor(target),
        });
      },
    ],
  }),
};

function isChecked(target: ElementName): boolean {
  return target.kind === "mui" ? MUI_CHECKED.has(target.name) : INTRINSIC_CHECKED.has(target.name);
}

// specs/06 §10.2: the eight "labeled when" conditions.
function isLabeled(
  element: JSXOpeningElement,
  target: ElementName,
  ancestors: readonly Node[],
  resolve: RuleContext["resolve"],
  root: Node,
): boolean {
  // Item 2.
  if ([...ARIA_LABEL_KEYS].some((key) => isNamingValue(findAttribute(element, key)))) return true;
  const isMui = target.kind === "mui";
  // Item 3.
  if (isMui && target.name === "TextField" && isNamingValue(findAttribute(element, "label"))) return true;
  // Item 4.
  if (isMui && hasPropsAriaKey(element)) return true;
  // Item 5.
  if (isMui && target.name === "Select" && findAttribute(element, "labelId") !== undefined) return true;
  // Item 6.
  if (isMui && CONTROL_TYPES.has(target.name) && isControlOfLabeledFormControlLabel(ancestors, resolve)) return true;
  // Item 7.
  const id = literalString(findAttribute(element, "id")?.value);
  if (id !== undefined && labelTargets(root, resolve).has(id)) return true;
  // Item 8.
  if (!isMui && ancestors.some(isLabelElement)) return true;
  return false;
}

function hasPropsAriaKey(element: JSXOpeningElement): boolean {
  return element.attributes.some(
    (attribute) =>
      attribute.type === "JSXAttribute" &&
      attribute.name.type === "JSXIdentifier" &&
      PROPS_ATTRIBUTES.has(attribute.name.name) &&
      attribute.value?.type === "JSXExpressionContainer" &&
      attribute.value.expression.type === "ObjectExpression" &&
      hasAriaKey(attribute.value.expression, 1),
  );
}

// Keys at depths 1 to 3 of the object literal (spec: "at any depth up to 3").
function hasAriaKey(object: ObjectExpression, depth: number): boolean {
  return object.properties.some((property) => {
    if (property.type !== "ObjectProperty" || property.computed) return false;
    const key = property.key.type === "Identifier" ? property.key.name : property.key.type === "StringLiteral" ? property.key.value : undefined;
    if (key !== undefined && ARIA_LABEL_KEYS.has(key)) return true;
    return depth < 3 && property.value.type === "ObjectExpression" && hasAriaKey(property.value, depth + 1);
  });
}

// Item 6: the element is the `control` of a labeled FormControlLabel.
// Ancestors end with: FormControlLabel opening, control attribute, container, this element.
function isControlOfLabeledFormControlLabel(ancestors: readonly Node[], resolve: RuleContext["resolve"]): boolean {
  const n = ancestors.length;
  const element = ancestors[n - 1];
  const container = ancestors[n - 2];
  const attribute = ancestors[n - 3];
  const opening = ancestors[n - 4];
  if (element?.type !== "JSXElement" || container?.type !== "JSXExpressionContainer") return false;
  if (attribute?.type !== "JSXAttribute" || attribute.name.type !== "JSXIdentifier" || attribute.name.name !== "control") return false;
  if (opening?.type !== "JSXOpeningElement") return false;
  const target = resolve(opening.name);
  if (target?.kind !== "mui" || target.name !== "FormControlLabel") return false;
  return isNamingValue(findAttribute(opening, "label"));
}

// Item 7: `id` literals that some label, InputLabel or FormLabel points at with htmlFor.
function labelTargets(root: Node, resolve: RuleContext["resolve"]): Set<string> {
  const targets = new Set<string>();
  walk(root, {
    JSXOpeningElement: [
      (node) => {
        const element = node as JSXOpeningElement;
        const target = resolve(element.name);
        const isLabel =
          target?.kind === "intrinsic"
            ? target.name === "label"
            : target?.kind === "mui" && (target.name === "InputLabel" || target.name === "FormLabel");
        if (!isLabel) return;
        const htmlFor = literalString(findAttribute(element, "htmlFor")?.value);
        if (htmlFor !== undefined) targets.add(htmlFor);
      },
    ],
  });
  return targets;
}

// Item 8: an intrinsic label element among the JSX ancestors.
function isLabelElement(node: Node): boolean {
  if (node.type !== "JSXElement") return false;
  const name = node.openingElement.name;
  return name.type === "JSXIdentifier" && name.name === "label";
}

// specs/06 §10.3 fix text by element.
function fixFor(target: ElementName): string {
  if (target.kind === "mui") {
    if (target.name === "TextField") return 'Add a label prop, for example label="Email".';
    if (target.name === "Select") return "Add an InputLabel with an id and pass it as labelId.";
    if (CONTROL_TYPES.has(target.name)) return "Wrap it in FormControlLabel with a label, or add aria-label.";
  }
  return "Add aria-label, or an InputLabel with htmlFor matching this input's id.";
}
