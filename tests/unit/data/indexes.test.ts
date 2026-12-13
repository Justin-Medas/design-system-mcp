import { describe, it, expect } from "vitest";
import { resolve } from "node:path";
import { loadData } from "../../../src/data/load.js";

const data = loadData(resolve("tests/fixtures/data"));
const { indexes } = data;

describe("buildIndexes", () => {
  it("FR-014-3 lookup indexes", () => {
    const button = data.components.components.find((c) => c.name === "Button");

    expect(indexes.componentByLowerName.size).toBe(13);
    expect(indexes.componentByLowerName.get("button")).toBe(button);
    expect(indexes.componentByLowerName.has("Button")).toBe(false);
    expect(indexes.componentByLowerName.get("nothere")).toBeUndefined();

    expect([...indexes.exportNames]).toEqual(data.components.exports);
    expect(indexes.exportNames.has("ButtonBase")).toBe(true);

    expect([...(indexes.propsByComponent.get("Button")?.keys() ?? [])]).toEqual([
      "children",
      "color",
      "disabled",
      "endIcon",
      "fullWidth",
      "href",
      "size",
      "startIcon",
      "sx",
      "variant",
    ]);
    expect(indexes.propsByComponent.get("Button")?.get("size")).toBe(
      button?.props.find((p) => p.name === "size"),
    );
    expect(indexes.propsByComponent.get("Nope")).toBeUndefined();

    expect(indexes.allowedAttributes.get("Button")).toEqual(
      new Set([
        "children",
        "color",
        "disabled",
        "endIcon",
        "fullWidth",
        "href",
        "size",
        "startIcon",
        "sx",
        "variant",
        "aria-describedby",
        "aria-label",
        "aria-labelledby",
        "aria-live",
        "key",
        "ref",
        "onBlur",
        "onChange",
        "onClick",
        "onFocus",
        "onKeyDown",
        "className",
        "hidden",
        "id",
        "lang",
        "role",
        "style",
        "tabIndex",
        "title",
        "form",
        "name",
        "type",
        "value",
      ]),
    );
    expect(indexes.allowedAttributes.get("Stack")).toEqual(
      new Set([
        "children",
        "direction",
        "divider",
        "spacing",
        "sx",
        "aria-describedby",
        "aria-label",
        "aria-labelledby",
        "aria-live",
        "key",
        "ref",
        "onBlur",
        "onChange",
        "onClick",
        "onFocus",
        "onKeyDown",
        "className",
        "hidden",
        "id",
        "lang",
        "role",
        "style",
        "tabIndex",
        "title",
      ]),
    );
  });
});
