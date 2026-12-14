import type { JSXAttribute, JSXOpeningElement } from "@babel/types";
import { didYouMean } from "../../search/did-you-mean.js";
import type { Rule } from "../index.js";

// specs/06 §6: an explicit attribute on a curated MUI element that C does not accept.
export const unknownProp: Rule = {
  name: "unknown-prop",
  visitors: ({ data, resolve, report }) => ({
    JSXOpeningElement: [
      (node) => {
        const element = node as JSXOpeningElement;
        const target = resolve(element.name);
        if (target?.kind !== "mui" || !target.curated) return;
        const component = target.name;
        // Polymorphic: the target decides the props.
        if (element.attributes.some((a) => a.type === "JSXAttribute" && attributeName(a) === "component")) return;

        const allowed = data.indexes.allowedAttributes.get(component) ?? new Set<string>();
        const propNames = [...(data.indexes.propsByComponent.get(component)?.keys() ?? [])];
        for (const attribute of element.attributes) {
          if (attribute.type !== "JSXAttribute" || attribute.name.type !== "JSXIdentifier") continue;
          const name = attribute.name.name;
          if (isAllowed(name, allowed)) continue;
          const loc = attribute.name.loc?.start;
          if (!loc) continue;
          const best = didYouMean(name, propNames, 1)[0];
          report({
            rule: "unknown-prop",
            severity: "error",
            line: loc.line,
            column: loc.column + 1,
            message: `${component} does not accept prop '${name}'.`,
            fix: best === undefined ? `See get_component('${component}') for the props it accepts.` : `Did you mean '${best}'?`,
          });
        }
      },
    ],
  }),
};

function attributeName(attribute: JSXAttribute): string | undefined {
  return attribute.name.type === "JSXIdentifier" ? attribute.name.name : undefined;
}

function isAllowed(name: string, allowed: ReadonlySet<string>): boolean {
  return (
    allowed.has(name) ||
    name === "key" ||
    name === "ref" ||
    name === "children" ||
    name.startsWith("data-") ||
    name.startsWith("aria-")
  );
}

