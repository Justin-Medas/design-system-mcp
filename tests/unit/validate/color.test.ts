import { describe, expect, it } from "vitest";
import {
  colorFix,
  firstColorMatch,
  nearestPaletteEntry,
  parseColor,
  type PaletteEntry,
} from "../../../src/validate/color.js";

const palette: PaletteEntry[] = [
  { path: "palette.grey.400", rgb: [189, 189, 189], value: "#bdbdbd" },
  { path: "palette.common.white", rgb: [255, 255, 255], value: "#fff" },
  { path: "palette.common.black", rgb: [0, 0, 0], value: "#000" },
];

describe("color parsing", () => {
  it("FR-043-1 color parsing", () => {
    expect(parseColor("#fff")?.rgb).toEqual([255, 255, 255]);
    expect(parseColor("#ffff")).toEqual({ rgb: [255, 255, 255], alpha: 1 });
    expect(parseColor("#1976d2")).toEqual({ rgb: [25, 118, 210], alpha: 1 });
    expect(parseColor("#1976d2cc")?.rgb).toEqual([25, 118, 210]);
    expect(parseColor("#1976d2cc")?.alpha).toBeCloseTo(0.8, 5);
    expect(parseColor("rgb(25, 118, 210)")).toEqual({
      rgb: [25, 118, 210],
      alpha: 1,
    });
    expect(parseColor("rgba(25,118,210,0.5)")).toEqual({
      rgb: [25, 118, 210],
      alpha: 0.5,
    });
    expect(parseColor("rgb(100%, 0%, 50%)")).toEqual({
      rgb: [255, 0, 128],
      alpha: 1,
    });
    expect(parseColor("hsl(0, 100%, 50%)")).toEqual({
      rgb: [255, 0, 0],
      alpha: 1,
    });
    expect(parseColor("hsl(240, 100%, 50%)")).toEqual({
      rgb: [0, 0, 255],
      alpha: 1,
    });
  });

  it("FR-043-1 HSL sectors map to exact RGB", () => {
    expect(parseColor("hsl(120, 100%, 50%)")?.rgb).toEqual([0, 255, 0]);
    expect(parseColor("hsl(60, 100%, 50%)")?.rgb).toEqual([255, 255, 0]);
    expect(parseColor("hsl(180, 100%, 50%)")?.rgb).toEqual([0, 255, 255]);
    expect(parseColor("hsl(300, 100%, 50%)")?.rgb).toEqual([255, 0, 255]);
    expect(parseColor("hsla(240, 100%, 50%, 0.5)")).toEqual({
      rgb: [0, 0, 255],
      alpha: 0.5,
    });
  });

  it("FR-043-1 a match that does not parse gives no color", () => {
    expect(parseColor("#12345")).toBeUndefined();
    expect(parseColor("rgb(1, 2)")).toBeUndefined();
    expect(parseColor("rgb(a, b, c)")).toBeUndefined();
    expect(parseColor("hsl(0, x%, 50%)")).toBeUndefined();
  });

  it("FR-043-1 first match is the leftmost color in the text", () => {
    expect(firstColorMatch("1px solid #ccc")).toBe("#ccc");
    expect(firstColorMatch("rgb(0, 0, 0) #fff")).toBe("rgb(0, 0, 0)");
    expect(firstColorMatch("#fffx")).toBeUndefined();
    expect(firstColorMatch("primary.main")).toBeUndefined();
  });
});

describe("nearest token and fix text", () => {
  it("FR-043-2 nearest token and fix text", () => {
    expect(nearestPaletteEntry([0, 0, 0], palette)).toEqual({
      entry: palette[2],
      distance: 0,
    });
    expect(nearestPaletteEntry([51, 51, 51], palette)?.entry.path).toBe(
      "palette.common.black",
    );
    expect(nearestPaletteEntry([204, 204, 204], palette)).toEqual({
      entry: palette[0],
      distance: 675,
    });
    expect(colorFix("#000", palette)).toBe(
      "Use the theme token 'common.black' (for example sx={{ color: 'common.black' }}).",
    );
    expect(colorFix("#ccc", palette)).toBe(
      "Nearest theme token: 'grey.400' (#bdbdbd).",
    );
    expect(colorFix("rgb(255, 255, 255)", palette)).toBe(
      "Use the theme token 'common.white' (for example sx={{ color: 'common.white' }}).",
    );
    expect(colorFix("#fff", [])).toBeUndefined();
    expect(colorFix("#12345", palette)).toBeUndefined();
  });

  it("FR-043-2 ties go to the earlier token", () => {
    const tied: PaletteEntry[] = [
      { path: "palette.a.first", rgb: [10, 0, 0], value: "#0a0000" },
      { path: "palette.a.second", rgb: [0, 10, 0], value: "#000a00" },
    ];
    expect(nearestPaletteEntry([0, 0, 0], tied)?.entry.path).toBe(
      "palette.a.first",
    );
    expect(colorFix("#000", tied)).toBe(
      "Nearest theme token: 'a.first' (#0a0000).",
    );
  });
});
