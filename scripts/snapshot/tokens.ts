import { createTheme, type Theme } from "@mui/material/styles";

export interface FlatToken {
  path: string;
  value: string | number;
}
export interface UsageRule {
  match: string;
  usage: string;
}
export interface UsageToken extends FlatToken {
  usage: string;
}
export interface Groups<T> {
  palette: T[];
  spacing: T[];
  typography: T[];
  breakpoints: T[];
  shape: T[];
  shadows: T[];
}
export type ModeTokens = Groups<FlatToken>;

const SKIP = new Set(["mode", "contrastThreshold", "tonalOffset"]);
const SPACING_STEPS = [0, 0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12];
const VARIANTS = [
  "h1", "h2", "h3", "h4", "h5", "h6", "subtitle1", "subtitle2",
  "body1", "body2", "button", "caption", "overline",
];

const isLeaf = (v: unknown): v is string | number =>
  typeof v === "string" || typeof v === "number";

function leaves(obj: unknown, prefix: string, skip: Set<string>, out: FlatToken[]): void {
  if (typeof obj !== "object" || obj === null) return;
  for (const [key, v] of Object.entries(obj)) {
    if (skip.has(key)) continue;
    if (isLeaf(v)) out.push({ path: `${prefix}.${key}`, value: v });
    else leaves(v, `${prefix}.${key}`, skip, out);
  }
}

export function flattenTheme(theme: Theme): ModeTokens {
  const palette: FlatToken[] = [];
  leaves(theme.palette, "palette", SKIP, palette);

  const spacing = SPACING_STEPS.map((n) => ({
    path: `spacing(${n})`,
    value: theme.spacing(n),
  }));

  const typography: FlatToken[] = [];
  const typo = theme.typography as unknown as Record<string, unknown>;
  for (const [key, v] of Object.entries(typo)) {
    if (isLeaf(v)) typography.push({ path: `typography.${key}`, value: v });
  }
  for (const variant of VARIANTS) {
    leaves(typo[variant], `typography.${variant}`, new Set(), typography);
  }

  const breakpoints: FlatToken[] = [];
  leaves(theme.breakpoints.values, "breakpoints.values", new Set(), breakpoints);

  const shape: FlatToken[] = [];
  leaves(theme.shape, "shape", new Set(), shape);

  const shadows = theme.shadows.map((value, i) => ({ path: `shadows.${i}`, value }));

  return { palette, spacing, typography, breakpoints, shape, shadows };
}

const escapeRe = (s: string) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&");

/** `*` matches one or more characters, including dots. */
export function matchesPattern(pattern: string, path: string): boolean {
  const re = new RegExp(`^${pattern.split("*").map(escapeRe).join(".+")}$`);
  return re.test(path);
}

export function findUsage(rules: UsageRule[], path: string): string | undefined {
  return rules.find((r) => matchesPattern(r.match, path))?.usage;
}

export function buildTokenModes(rules: UsageRule[]): {
  modes: Record<"light" | "dark", Groups<UsageToken>>;
  problems: string[];
} {
  const problems: string[] = [];
  const build = (theme: Theme, mode: string) => {
    const flat = flattenTheme(theme);
    const withUsage = (tokens: FlatToken[]): UsageToken[] => {
      const out: UsageToken[] = [];
      for (const t of tokens) {
        const usage = findUsage(rules, t.path);
        if (usage === undefined) problems.push(`${mode}: no token-usage rule matches ${t.path}`);
        else out.push({ ...t, usage });
      }
      return out;
    };
    return {
      palette: withUsage(flat.palette),
      spacing: withUsage(flat.spacing),
      typography: withUsage(flat.typography),
      breakpoints: withUsage(flat.breakpoints),
      shape: withUsage(flat.shape),
      shadows: withUsage(flat.shadows),
    };
  };
  const modes = {
    light: build(createTheme(), "light"),
    dark: build(createTheme({ palette: { mode: "dark" } }), "dark"),
  };
  return { modes, problems };
}
