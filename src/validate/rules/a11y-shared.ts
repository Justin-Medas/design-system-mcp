import type { JSXAttribute, JSXOpeningElement } from "@babel/types";
import { literalString } from "../style.js";

// The attribute with this name on an opening element, if any.
export function findAttribute(element: JSXOpeningElement, name: string): JSXAttribute | undefined {
  for (const attribute of element.attributes) {
    if (attribute.type === "JSXAttribute" && attribute.name.type === "JSXIdentifier" && attribute.name.name === name) {
      return attribute;
    }
  }
  return undefined;
}

// specs/06 §10.2 item 1 and §11 item 1: a spread attribute means the element cannot be checked.
export function hasSpread(element: JSXOpeningElement): boolean {
  return element.attributes.some((attribute) => attribute.type === "JSXSpreadAttribute");
}

// specs/06 §10.2 item 2 and §11 item 2: a non-empty literal string or any non-literal value.
export function isNamingValue(attribute: JSXAttribute | undefined): boolean {
  if (!attribute || !attribute.value) return false;
  const text = literalString(attribute.value);
  if (text === undefined) return true;
  return text.length > 0;
}
