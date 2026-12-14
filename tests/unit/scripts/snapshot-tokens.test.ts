import { createTheme } from "@mui/material/styles";
import { describe, expect, it } from "vitest";
import {
  buildTokenModes,
  findUsage,
  flattenTheme,
  matchesPattern,
} from "../../../scripts/snapshot/tokens.js";

const light = createTheme();
const dark = createTheme({ palette: { mode: "dark" } });
const paths = (t: { path: string }[]) => t.map((x) => x.path);

describe("snapshot tokens", () => {
  it("FR-023-1 token paths and order per group", () => {
    const f = flattenTheme(light);
    expect(Object.keys(f)).toEqual([
      "palette", "spacing", "typography", "breakpoints", "shape", "shadows",
    ]);
    expect(paths(f.palette).slice(0, 4)).toEqual([
      "palette.common.black", "palette.common.white",
      "palette.primary.main", "palette.primary.light",
    ]);
    expect(paths(f.palette)).not.toContain("palette.mode");
    expect(paths(f.palette)).not.toContain("palette.tonalOffset");
    expect(paths(f.palette)).not.toContain("palette.contrastThreshold");
    expect(paths(f.palette).some((p) => p.includes("getContrastText"))).toBe(false);
    expect(paths(f.spacing)).toEqual(
      [0, 0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12].map((n) => `spacing(${n})`),
    );
    const typo = paths(f.typography);
    expect(typo.slice(0, 8)).toEqual([
      "typography.htmlFontSize", "typography.fontFamily", "typography.fontSize",
      "typography.fontWeightLight", "typography.fontWeightRegular",
      "typography.fontWeightMedium", "typography.fontWeightBold",
      "typography.h1.fontFamily",
    ]);
    expect(typo.at(-1)).toBe("typography.overline.textTransform");
    expect(typo.indexOf("typography.button.fontSize")).toBeGreaterThan(
      typo.indexOf("typography.body2.fontSize"),
    );
    expect(paths(f.breakpoints)).toEqual([
      "breakpoints.values.xs", "breakpoints.values.sm", "breakpoints.values.md",
      "breakpoints.values.lg", "breakpoints.values.xl",
    ]);
    expect(paths(f.shape)).toEqual(["shape.borderRadius"]);
    expect(f.shadows).toHaveLength(25);
    expect(f.shadows[24]?.path).toBe("shadows.24");
  });

  it("FR-023-2 values per mode", () => {
    const l = flattenTheme(light);
    const d = flattenTheme(dark);
    expect(l.spacing[2]).toEqual({ path: "spacing(1)", value: "8px" });
    expect(l.spacing[1]?.value).toBe("4px");
    expect(l.breakpoints[1]?.value).toBe(600);
    expect(l.shape[0]?.value).toBe(4);
    expect(l.shadows[0]?.value).toBe("none");
    const get = (t: { path: string; value: unknown }[], p: string) =>
      t.find((x) => x.path === p)?.value;
    expect(get(l.palette, "palette.primary.main")).toBe(light.palette.primary.main);
    expect(get(d.palette, "palette.primary.main")).toBe(dark.palette.primary.main);
    expect(get(l.palette, "palette.text.primary")).not.toBe(get(d.palette, "palette.text.primary"));
    expect(get(l.typography, "typography.h1.fontSize")).toBe(light.typography.h1.fontSize);
    expect(d.spacing).toEqual(l.spacing);
    expect(d.typography).toEqual(l.typography);
    expect(d.breakpoints).toEqual(l.breakpoints);
    expect(d.shape).toEqual(l.shape);
    expect(d.shadows).toEqual(l.shadows);
  });

  it("FR-023-3 path pattern matching", () => {
    expect(matchesPattern("palette.*", "palette.primary.main")).toBe(true);
    expect(matchesPattern("palette.primary.*", "palette.primary")).toBe(false);
    expect(matchesPattern("palette.primary.*", "palette.primary.")).toBe(false);
    expect(matchesPattern("palette.primary.*", "palette.primary.main")).toBe(true);
    expect(matchesPattern("spacing(*)", "spacing(0.5)")).toBe(true);
    expect(matchesPattern("spacing(*)", "spacing()")).toBe(false);
    expect(matchesPattern("palette.text", "paletteXtext")).toBe(false);
    expect(matchesPattern("palette", "palette.x")).toBe(false);
    expect(matchesPattern("x", "ax")).toBe(false);
    const rules = [
      { match: "palette.primary.main", usage: "first usage text" },
      { match: "palette.*", usage: "second usage text" },
    ];
    expect(findUsage(rules, "palette.primary.main")).toBe("first usage text");
    expect(findUsage(rules, "palette.primary.light")).toBe("second usage text");
    expect(findUsage(rules, "shape.borderRadius")).toBeUndefined();
  });

  it("FR-023-4 every unmatched path is reported", () => {
    const { problems, modes } = buildTokenModes([
      { match: "palette.*", usage: "palette usage text" },
      { match: "shadows.*", usage: "shadow usage text" },
    ]);
    const lightProblems = problems.filter((p) => p.startsWith("light:"));
    expect(lightProblems).toContain("light: no token-usage rule matches spacing(0)");
    expect(lightProblems).toContain("light: no token-usage rule matches shape.borderRadius");
    expect(lightProblems).toContain("light: no token-usage rule matches breakpoints.values.xl");
    expect(lightProblems).toHaveLength(12 + 74 + 5 + 1);
    expect(problems.filter((p) => p.startsWith("dark:"))).toHaveLength(92);
    expect(modes.light.palette).toHaveLength(57);
    expect(modes.light.palette[0]).toEqual({
      path: "palette.common.black", value: "#000", usage: "palette usage text",
    });
  });
});
