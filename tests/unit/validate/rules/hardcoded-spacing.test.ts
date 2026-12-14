import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { loadData } from "../../../../src/data/load.js";
import { validate } from "../../../../src/validate/index.js";
import { hardcodedSpacing } from "../../../../src/validate/rules/hardcoded-spacing.js";

const data = loadData(resolve("tests/fixtures/data"));
const run = (code: string) => validate(code, data, [hardcodedSpacing]).issues;

const IMPORT = "import { Stack } from '@mui/material';\n";
const MUI_IMPORT = "import { Box, Button, Stack } from '@mui/material';\n";

const SPACING_KEYS_9_1 = [
  "m", "mt", "mr", "mb", "ml", "mx", "my", "p", "pt", "pr", "pb", "pl", "px", "py",
  "margin", "marginTop", "marginRight", "marginBottom", "marginLeft", "marginX", "marginY",
  "marginInline", "marginInlineStart", "marginInlineEnd", "marginBlock", "marginBlockStart",
  "marginBlockEnd", "padding", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft",
  "paddingX", "paddingY", "paddingInline", "paddingInlineStart", "paddingInlineEnd",
  "paddingBlock", "paddingBlockStart", "paddingBlockEnd", "gap", "rowGap", "columnGap",
];

describe("hardcoded-spacing", () => {
  it("AC-VC-4 hardcoded-spacing sx padding string", () => {
    expect(run("<Box sx={{ p: '16px' }} />")).toEqual([
      {
        rule: "hardcoded-spacing",
        severity: "warning",
        line: 1,
        column: 15,
        message: "Hard-coded spacing '16px'. Use theme spacing.",
        fix: "Use theme spacing 2 (for example sx={{ p: 2 }}), which is 16px.",
      },
    ]);
  });

  it("AC-VC-4 hardcoded-spacing sx margin with two values", () => {
    const issues = run("<Box sx={{ margin: '8px 16px' }} />");
    expect(issues).toHaveLength(1);
    expect(issues[0]?.fix).toBe("Use theme.spacing(1, 2).");
  });

  it("AC-VC-4 hardcoded-spacing style numeric padding", () => {
    expect(run("<div style={{ padding: 16 }} />")).toEqual([
      {
        rule: "hardcoded-spacing",
        severity: "warning",
        line: 1,
        column: 24,
        message: "Hard-coded spacing '16'. Use theme spacing.",
        fix: "Use theme spacing 2 (for example sx={{ p: 2 }}), which is 16px.",
      },
    ]);
  });

  it("AC-VC-4 hardcoded-spacing responsive object value", () => {
    const issues = run("<Box sx={{ p: { xs: '8px' } }} />");
    expect(issues).toHaveLength(1);
    expect(issues[0]?.message).toBe("Hard-coded spacing '8px'. Use theme spacing.");
    expect(issues[0]?.fix).toBe("Use theme spacing 1 (for example sx={{ p: 1 }}), which is 8px.");
  });

  it("AC-VC-4 hardcoded-spacing MUI spacing attribute", () => {
    expect(run(`${IMPORT}<Stack spacing="16px" />`)).toEqual([
      {
        rule: "hardcoded-spacing",
        severity: "warning",
        line: 2,
        column: 16,
        message: "Hard-coded spacing '16px'. Use theme spacing.",
        fix: "Use theme spacing 2 (for example sx={{ p: 2 }}), which is 16px.",
      },
    ]);
  });

  it.each([
    ["theme multiplier number in sx", "<Box sx={{ p: 2 }} />"],
    ["px string on a non-spacing key", "<Box sx={{ width: '16px' }} />"],
    ["zero in style", "<div style={{ padding: 0 }} />"],
    ["zero px string", "<Box sx={{ p: '0px' }} />"],
    ["auto string", "<Box sx={{ m: 'auto' }} />"],
    ["percent string", "<Box sx={{ p: '50%' }} />"],
    ["rem string", "<Box sx={{ p: '1rem' }} />"],
    ["numeric width in style", "<div style={{ width: 16 }} />"],
    ["px string on a non-MUI spacing attribute", '<div spacing="16px" />'],
  ])("AC-VC-4 hardcoded-spacing not reported: %s", (_name, code) => {
    expect(run(code)).toEqual([]);
  });

  it("FR-044-2 one issue per literal with position and message", () => {
    const issues = run("<div style={{ padding: 16, margin: 8, width: 24 }} />");
    expect(issues.map((issue) => [issue.column, issue.message])).toEqual([
      [24, "Hard-coded spacing '16'. Use theme spacing."],
      [36, "Hard-coded spacing '8'. Use theme spacing."],
    ]);
    const twoValues = run("<Box sx={{ margin: '8px 16px' }} />");
    expect(twoValues).toHaveLength(1);
    expect(twoValues[0]?.column).toBe(20);
  });

  it("FR-044-2 style px string is reported with exact position and fix", () => {
    expect(run("<div style={{ padding: '16px' }} />")).toEqual([
      {
        rule: "hardcoded-spacing",
        severity: "warning",
        line: 1,
        column: 24,
        message: "Hard-coded spacing '16px'. Use theme spacing.",
        fix: "Use theme spacing 2 (for example sx={{ p: 2 }}), which is 16px.",
      },
    ]);
  });

  it("FR-044-2 style auto string is not reported", () => {
    expect(run("<div style={{ margin: 'auto' }} />")).toEqual([]);
  });

  it("FR-044-2 MUI numeric spacing attribute is not reported", () => {
    expect(run(`${IMPORT}<Stack spacing={2} />`)).toEqual([]);
  });

  it("FR-044-2 MUI px string on spacing key attribute is reported", () => {
    const issues = run(`${MUI_IMPORT}<Box p="16px" />`);
    expect(issues).toHaveLength(1);
    expect(issues[0]?.message).toBe("Hard-coded spacing '16px'. Use theme spacing.");
  });

  it("FR-044-2 MUI braced px string on spacing attribute is reported", () => {
    const issues = run(`${MUI_IMPORT}<Stack spacing={'16px'} />`);
    expect(issues).toHaveLength(1);
    expect(issues[0]?.message).toBe("Hard-coded spacing '16px'. Use theme spacing.");
  });

  it("FR-044-2 MUI px string on non-spacing attribute is not reported", () => {
    expect(run(`${MUI_IMPORT}<Button width="16px" />`)).toEqual([]);
  });

  it.each(SPACING_KEYS_9_1)("AC-VC-4 spacing key %s with px string gives one issue", (key) => {
    expect(run(`<Box sx={{ ${key}: '16px' }} />`)).toHaveLength(1);
  });

  it("FR-044-2 two-level responsive object is not reported", () => {
    expect(run("<Box sx={{ p: { xs: { foo: '8px' } } }} />")).toEqual([]);
  });

  it("FR-044-2 nested self-reference is reported once", () => {
    expect(run("<Box sx={{ p: { p: '8px' } }} />")).toHaveLength(1);
  });
});
