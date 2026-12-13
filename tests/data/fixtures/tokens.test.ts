import { readFileSync } from "node:fs";
import { it, expect } from "vitest";
import { createTheme } from "@mui/material/styles";
import { TokensFile } from "../../../src/data/schemas.js";

const raw: unknown = JSON.parse(readFileSync("tests/fixtures/data/tokens.json", "utf8"));
const fixture = TokensFile.parse(raw);
const GROUPS = ["palette", "spacing", "typography", "breakpoints", "shape", "shadows"] as const;

const EXPECTED: Record<(typeof GROUPS)[number], string[]> = {
  palette: [
    "palette.primary.main", "palette.primary.light", "palette.primary.dark", "palette.primary.contrastText",
    "palette.secondary.main", "palette.error.main", "palette.success.main",
    "palette.text.primary", "palette.text.secondary", "palette.background.default", "palette.background.paper",
    "palette.grey.300", "palette.grey.400", "palette.divider", "palette.common.black", "palette.common.white",
  ],
  spacing: ["spacing(0.5)", "spacing(1)", "spacing(2)", "spacing(3)", "spacing(4)"],
  typography: ["typography.fontFamily", "typography.h4.fontSize", "typography.body1.fontSize"],
  breakpoints: ["breakpoints.values.xs", "breakpoints.values.sm", "breakpoints.values.md", "breakpoints.values.lg", "breakpoints.values.xl"],
  shape: ["shape.borderRadius"],
  shadows: ["shadows.0", "shadows.1", "shadows.2"],
};

const light = createTheme();
const dark = createTheme({ palette: { mode: "dark" } });

const at = (obj: object, path: string): unknown =>
  path.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], obj);

// Reads the theme value for a fixture path, using the same path formats as specs/08 §5.
function themeValue(theme: ReturnType<typeof createTheme>, path: string): unknown {
  if (path.startsWith("spacing(")) return theme.spacing(Number(path.slice(8, -1)));
  return at(theme, path);
}

const pathsOf = (mode: "light" | "dark", group: (typeof GROUPS)[number]) =>
  fixture.modes[mode][group].map((t) => t.path);

it("FR-010-1 tokens fixture parses with the schema", () => {
  const result = TokensFile.safeParse(raw);
  expect(result.success).toBe(true);
});

it("FR-010-2 both modes have exactly the specs/05 §7.2 paths", () => {
  for (const mode of ["light", "dark"] as const) {
    for (const group of GROUPS) {
      expect(pathsOf(mode, group), `${mode}.${group}`).toEqual(EXPECTED[group]);
    }
  }
});

it("FR-010-3 values equal the default theme", () => {
  const themes = { light, dark } as const;
  for (const mode of ["light", "dark"] as const) {
    for (const group of GROUPS) {
      for (const token of fixture.modes[mode][group]) {
        expect(token.value, `${mode} ${token.path}`).toEqual(themeValue(themes[mode], token.path));
      }
    }
  }
});

it("FR-010-4 only palette differs between modes", () => {
  for (const group of GROUPS) {
    if (group === "palette") continue;
    expect(fixture.modes.dark[group], group).toEqual(fixture.modes.light[group]);
  }
  const bg = (mode: "light" | "dark") =>
    fixture.modes[mode].palette.find((t) => t.path === "palette.background.default")?.value;
  expect(bg("light")).toBe("#fff");
  expect(bg("dark")).toBe("#121212");
  expect(bg("dark")).not.toBe(bg("light"));
});
