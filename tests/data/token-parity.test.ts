import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createTheme } from "@mui/material/styles";
import { describe, expect, it } from "vitest";

interface Token {
  path: string;
  value: unknown;
  usage: string;
}
interface TokensFile {
  modes: Record<string, { palette: Token[]; spacing: Token[]; shadows: Token[] }>;
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const tokens = JSON.parse(await readFile(path.join(root, "data", "tokens.json"), "utf8")) as TokensFile;

const themes: Record<string, ReturnType<typeof createTheme>> = {
  light: createTheme(),
  dark: createTheme({ palette: { mode: "dark" } }),
};

const SKIPPED_PALETTE_KEYS = new Set(["mode", "contrastThreshold", "tonalOffset"]);

/** Depth-first leaves of theme.palette as `palette.<keys>` (08 §5). */
function paletteLeaves(node: unknown, prefix: string, out: Map<string, unknown>): Map<string, unknown> {
  for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
    if (SKIPPED_PALETTE_KEYS.has(key) || typeof value === "function") continue;
    const p = `${prefix}.${key}`;
    if (typeof value === "string" || typeof value === "number") out.set(p, value);
    else if (value !== null && typeof value === "object") paletteLeaves(value, p, out);
  }
  return out;
}

describe("AC-GEN-3 token parity", () => {
  it("AC-GEN-3 palette tokens equal createTheme in both modes", () => {
    for (const [mode, theme] of Object.entries(themes)) {
      const tokenList = tokens.modes[mode]?.palette ?? [];
      const expected = paletteLeaves(theme.palette, "palette", new Map());
      const actual = new Map(tokenList.map((t) => [t.path, t.value]));
      expect({ mode, count: actual.size, values: Object.fromEntries(actual) }).toEqual({
        mode,
        count: expected.size,
        values: Object.fromEntries(expected),
      });
    }
  });

  it("AC-GEN-3 spacing tokens equal theme.spacing(n)", () => {
    for (const [mode, theme] of Object.entries(themes)) {
      const list = tokens.modes[mode]?.spacing ?? [];
      expect(list.length).toBe(12);
      for (const t of list) {
        const m = /^spacing\((.+)\)$/.exec(t.path);
        expect(m).not.toBeNull();
        const n = Number(m?.[1]);
        expect({ mode, path: t.path, value: t.value }).toEqual({
          mode,
          path: t.path,
          value: theme.spacing(n),
        });
      }
    }
  });

  it("AC-GEN-3 shadow tokens equal theme.shadows[i]", () => {
    for (const [mode, theme] of Object.entries(themes)) {
      const list = tokens.modes[mode]?.shadows ?? [];
      expect(list.length).toBe(theme.shadows.length);
      for (const t of list) {
        const m = /^shadows\.(\d+)$/.exec(t.path);
        expect(m).not.toBeNull();
        const i = Number(m?.[1]);
        expect({ mode, path: t.path, value: t.value }).toEqual({
          mode,
          path: t.path,
          value: theme.shadows[i],
        });
      }
    }
  });
});
