import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { loadData } from "../../../src/data/load.js";
import { filterComponents, splitCamel } from "../../../src/search/component-filter.js";

const components = loadData(resolve("tests/fixtures/data")).components.components;

function names(result: { name: string }[]): string[] {
  return result.map((component) => component.name);
}

describe("component filter", () => {
  it("FR-030-2 filter examples and splitCamel", () => {
    expect(names(filterComponents(components, { category: undefined, query: "button" }))).toEqual([
      "Button",
      "IconButton",
    ]);
    expect(names(filterComponents(components, { category: undefined, query: "icon button" }))).toEqual([
      "IconButton",
    ]);
    expect(names(filterComponents(components, { category: "layout", query: undefined }))).toEqual([
      "Box",
      "Stack",
    ]);
    expect(splitCamel("IconButton")).toBe("Icon Button");
  });

  it("AC-LC-3 query matches keywords and summaries, not only names", () => {
    expect(names(filterComponents(components, { category: undefined, query: "cta" }))).toEqual(["Button"]);
    expect(names(filterComponents(components, { category: undefined, query: "Text Box" }))).toEqual([
      "FormControlLabel",
      "TextField",
    ]);
  });
});
