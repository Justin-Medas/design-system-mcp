import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { loadData } from "../../../src/data/load.js";
import {
  filterComponents,
  splitCamel,
} from "../../../src/search/component-filter.js";

const components = loadData(resolve("tests/fixtures/data")).components
  .components;

function names(result: { name: string }[]): string[] {
  return result.map((component) => component.name);
}

describe("component filter", () => {
  it("FR-030-2 filter examples and splitCamel", () => {
    expect(
      names(
        filterComponents(components, { category: undefined, query: "button" }),
      ),
    ).toEqual(["Button", "IconButton"]);
    expect(
      names(
        filterComponents(components, {
          category: undefined,
          query: "icon button",
        }),
      ),
    ).toEqual(["IconButton"]);
    expect(
      names(
        filterComponents(components, { category: "layout", query: undefined }),
      ),
    ).toEqual(["Box", "Stack"]);
    expect(splitCamel("IconButton")).toBe("Icon Button");
  });

  it("AC-LC-1 results are sorted by name in code-point order", () => {
    const reversed = [...components].reverse();
    expect(
      names(
        filterComponents(reversed, { category: undefined, query: undefined }),
      ),
    ).toEqual([
      "Box",
      "Button",
      "Card",
      "Checkbox",
      "FormControlLabel",
      "IconButton",
      "InputLabel",
      "MenuItem",
      "Select",
      "Stack",
      "TextField",
      "Tooltip",
      "Typography",
    ]);
    const stack = components.find((component) => component.name === "Stack");
    const button = components.find((component) => component.name === "Button");
    const box = components.find((component) => component.name === "Box");
    if (stack === undefined || button === undefined || box === undefined) {
      throw new Error("fixture components missing");
    }
    const mixed = [
      { ...stack, name: "a" },
      { ...button, name: "B" },
      { ...box, name: "Box" },
    ];
    expect(
      names(filterComponents(mixed, { category: undefined, query: undefined })),
    ).toEqual(["B", "Box", "a"]);
  });

  it("AC-LC-3 query does not join keywords without a space", () => {
    expect(
      names(
        filterComponents(components, {
          category: undefined,
          query: "rowcolumn",
        }),
      ),
    ).toEqual([]);
  });

  it("AC-LC-3 query matches keywords and summaries, not only names", () => {
    expect(
      names(
        filterComponents(components, { category: undefined, query: "cta" }),
      ),
    ).toEqual(["Button"]);
    expect(
      names(
        filterComponents(components, {
          category: undefined,
          query: "Text Box",
        }),
      ),
    ).toEqual(["FormControlLabel", "TextField"]);
  });
});
