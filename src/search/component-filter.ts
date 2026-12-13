import type { Component } from "../data/indexes.js";
import { normalize } from "./normalize.js";

export interface ComponentFilter {
  category?: string;
  query?: string;
}

// specs/07 §5: "IconButton" becomes "Icon Button".
export function splitCamel(name: string): string {
  return name.replace(/([a-z0-9])([A-Z])/g, "$1 $2");
}

function codePointCompare(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

// specs/07 §5: category equality, then every query word must appear in the haystack; sort by name.
export function filterComponents<T extends Component>(
  components: readonly T[],
  filter: ComponentFilter,
): T[] {
  const words = filter.query === undefined ? undefined : normalize(filter.query).split(" ");
  return components
    .filter((component) => filter.category === undefined || component.category === filter.category)
    .filter((component) => {
      if (words === undefined) {
        return true;
      }
      const haystack = normalize(
        `${component.name} ${splitCamel(component.name)} ${component.summary} ${component.keywords.join(" ")}`,
      );
      return words.every((word) => haystack.includes(word));
    })
    .sort((a, b) => codePointCompare(a.name, b.name));
}
