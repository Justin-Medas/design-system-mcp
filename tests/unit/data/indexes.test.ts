import { describe, it, expect } from "vitest";
import { resolve } from "node:path";
import { loadData } from "../../../src/data/load.js";
import { buildPaletteRgb } from "../../../src/data/indexes.js";

const data = loadData(resolve("tests/fixtures/data"));
const { indexes } = data;

describe("buildIndexes", () => {
  it("FR-043-2 paletteRgb holds opaque light tokens in snapshot order", () => {
    expect(indexes.paletteRgb).toEqual([
      { path: "palette.primary.main", rgb: [25, 118, 210], value: "#1976d2" },
      { path: "palette.primary.light", rgb: [66, 165, 245], value: "#42a5f5" },
      { path: "palette.primary.dark", rgb: [21, 101, 192], value: "#1565c0" },
      { path: "palette.primary.contrastText", rgb: [255, 255, 255], value: "#fff" },
      { path: "palette.secondary.main", rgb: [156, 39, 176], value: "#9c27b0" },
      { path: "palette.error.main", rgb: [211, 47, 47], value: "#d32f2f" },
      { path: "palette.success.main", rgb: [46, 125, 50], value: "#2e7d32" },
      { path: "palette.background.default", rgb: [255, 255, 255], value: "#fff" },
      { path: "palette.background.paper", rgb: [255, 255, 255], value: "#fff" },
      { path: "palette.grey.300", rgb: [224, 224, 224], value: "#e0e0e0" },
      { path: "palette.grey.400", rgb: [189, 189, 189], value: "#bdbdbd" },
      { path: "palette.common.black", rgb: [0, 0, 0], value: "#000" },
      { path: "palette.common.white", rgb: [255, 255, 255], value: "#fff" },
    ]);
  });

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

describe("pattern term sets", () => {
  it("FR-033-2 pattern term sets T, K and X", () => {
    const signIn = indexes.patternTerms.get("fixture-sign-in");
    expect(signIn?.triggers).toEqual(["sign in", "log in", "login", "sign in form", "login page"]);
    expect([...(signIn?.T ?? [])]).toEqual(["sign", "log", "login", "form"]);
    expect([...(signIn?.K ?? [])]).toEqual(["auth", "password", "email", "credential"]);
    expect([...(signIn?.X ?? [])]).toEqual(["centered", "card", "field", "primary", "submit", "button"]);
    expect(indexes.patternTerms.size).toBe(3);
  });
});

describe("buildPaletteRgb", () => {
  it("FR-043-2 paletteRgb leaves out non-color values and alpha below 1", () => {
    const tokens = {
      modes: {
        light: {
          palette: [
            { path: "palette.a", value: "#fff" },
            { path: "palette.b", value: "not a color" },
            { path: "palette.c", value: "rgba(0, 0, 0, 0.5)" },
          ],
        },
      },
    } as unknown as Parameters<typeof buildPaletteRgb>[0];
    expect(buildPaletteRgb(tokens)).toStrictEqual([
      { path: "palette.a", rgb: [255, 255, 255], value: "#fff" },
    ]);
    expect(buildPaletteRgb(undefined)).toStrictEqual([]);
  });
});
