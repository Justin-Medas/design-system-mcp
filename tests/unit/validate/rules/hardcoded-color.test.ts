import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { loadData } from "../../../../src/data/load.js";
import { validate } from "../../../../src/validate/index.js";
import { hardcodedColor } from "../../../../src/validate/rules/hardcoded-color.js";

const data = loadData(resolve("tests/fixtures/data"));
const run = (code: string) => validate(code, data, [hardcodedColor]).issues;

const IMPORT = "import { Typography } from '@mui/material';\n";

describe("hardcoded-color", () => {
  it.each([
    ["sx color literal", "<Box sx={{ color: '#fff' }} />"],
    [
      "nested selector bgcolor",
      "<Box sx={{ '&:hover': { bgcolor: 'rgb(0, 0, 0)' } }} />",
    ],
    ["style border", "<div style={{ border: '1px solid #ccc' }} />"],
    ["MUI color attribute", `${IMPORT}<Typography color="#333" />`],
    ["arrow function sx", "<Box sx={(t) => ({ color: '#fff' })} />"],
    [
      "sx template literal without expressions",
      "<Box sx={{ color: `#fff` }} />",
    ],
    ["sx array with a hole", "<Box sx={{ border: [, '1px solid #ccc'] }} />"],
  ])("AC-VC-4 hardcoded-color reported: %s", (_name, code) => {
    const issues = run(code);
    expect(issues).toHaveLength(1);
    expect(issues[0]?.rule).toBe("hardcoded-color");
    expect(issues[0]?.severity).toBe("warning");
  });

  it.each([
    ["MUI bgcolor attribute", `${IMPORT}<Typography bgcolor="#fff" />`],
    [
      "MUI backgroundColor attribute",
      `${IMPORT}<Typography backgroundColor="#fff" />`,
    ],
    ["MUI borderColor attribute", `${IMPORT}<Typography borderColor="#fff" />`],
  ])(
    "AC-VC-4 hardcoded-color reported on color attribute: %s",
    (_name, code) => {
      const issues = run(code);
      expect(issues).toHaveLength(1);
      expect(issues[0]?.rule).toBe("hardcoded-color");
    },
  );

  it.each([
    ["non-MUI element", '<div color="#fff" />'],
    ["non-color MUI attribute", `${IMPORT}<Typography title="#fff" />`],
    ["unresolved local component", '<Foo color="#fff" />'],
  ])("AC-VC-4 hardcoded-color not reported: %s", (_name, code) => {
    expect(run(code)).toEqual([]);
  });

  it("AC-VC-4 expression container literal is placed on the string", () => {
    expect(run(`${IMPORT}<Typography color={'#333'} />`)).toEqual([
      {
        rule: "hardcoded-color",
        severity: "warning",
        line: 2,
        column: 20,
        message: "Hard-coded color '#333'. Use a theme palette token.",
        fix: "Nearest theme token: 'success.main' (#2e7d32).",
      },
    ]);
  });

  it.each([
    ["palette token string", "<Box sx={{ color: 'primary.main' }} />"],
    [
      "theme palette member",
      "<Box sx={{ color: theme.palette.primary.main }} />",
    ],
    ["className is not style", '<div className="#fff" />'],
    ["template with expression", "<Box sx={{ color: `${c}` }} />"],
  ])("AC-VC-4 hardcoded-color not reported: %s", (_name, code) => {
    expect(run(code)).toEqual([]);
  });

  it("FR-043-3 conditional and logical branches are checked per literal", () => {
    const cond = run("<Box sx={{ color: dark ? '#fff' : '#000' }} />");
    expect(cond).toEqual([
      {
        rule: "hardcoded-color",
        severity: "warning",
        line: 1,
        column: 26,
        message: "Hard-coded color '#fff'. Use a theme palette token.",
        fix: "Use the theme token 'primary.contrastText' (for example sx={{ color: 'primary.contrastText' }}).",
      },
      {
        rule: "hardcoded-color",
        severity: "warning",
        line: 1,
        column: 35,
        message: "Hard-coded color '#000'. Use a theme palette token.",
        fix: "Use the theme token 'common.black' (for example sx={{ color: 'common.black' }}).",
      },
    ]);
    const logical = run("<Box sx={{ color: ok && '#fff' }} />");
    expect(logical).toEqual([
      {
        rule: "hardcoded-color",
        severity: "warning",
        line: 1,
        column: 25,
        message: "Hard-coded color '#fff'. Use a theme palette token.",
        fix: "Use the theme token 'primary.contrastText' (for example sx={{ color: 'primary.contrastText' }}).",
      },
    ]);
    const logicalLeft = run("<Box sx={{ color: '#000' || fallback }} />");
    expect(logicalLeft).toEqual([
      {
        rule: "hardcoded-color",
        severity: "warning",
        line: 1,
        column: 19,
        message: "Hard-coded color '#000'. Use a theme palette token.",
        fix: "Use the theme token 'common.black' (for example sx={{ color: 'common.black' }}).",
      },
    ]);
    const array = run("<Box sx={{ border: ['1px solid #ccc'] }} />");
    expect(array).toEqual([
      {
        rule: "hardcoded-color",
        severity: "warning",
        line: 1,
        column: 21,
        message: "Hard-coded color '#ccc'. Use a theme palette token.",
        fix: "Nearest theme token: 'grey.400' (#bdbdbd).",
      },
    ]);
  });

  it("FR-043-3 one issue per literal with position and message", () => {
    const code = "<Box sx={{ color: '#fff', bgcolor: 'rgb(0, 0, 0) #ccc' }} />";
    const issues = run(code);
    expect(issues).toEqual([
      {
        rule: "hardcoded-color",
        severity: "warning",
        line: 1,
        column: 19,
        message: "Hard-coded color '#fff'. Use a theme palette token.",
        fix: "Use the theme token 'primary.contrastText' (for example sx={{ color: 'primary.contrastText' }}).",
      },
      {
        rule: "hardcoded-color",
        severity: "warning",
        line: 1,
        column: 36,
        message: "Hard-coded color 'rgb(0, 0, 0)'. Use a theme palette token.",
        fix: "Use the theme token 'common.black' (for example sx={{ color: 'common.black' }}).",
      },
    ]);
  });

  it("FR-043-3 nearest-token fix for a color attribute on a second line", () => {
    const issues = run(`${IMPORT}<Typography\n  color="#333"\n/>`);
    expect(issues).toEqual([
      {
        rule: "hardcoded-color",
        severity: "warning",
        line: 3,
        column: 9,
        message: "Hard-coded color '#333'. Use a theme palette token.",
        fix: "Nearest theme token: 'success.main' (#2e7d32).",
      },
    ]);
  });

  it("FR-043-3 an unparseable match is reported without a fix", () => {
    expect(run("<Box sx={{ color: '#12345' }} />")).toEqual([]);
    expect(run("<Box sx={{ color: 'hsl(x, 1%, 1%)' }} />")).toStrictEqual([
      {
        rule: "hardcoded-color",
        severity: "warning",
        line: 1,
        column: 19,
        message:
          "Hard-coded color 'hsl(x, 1%, 1%)'. Use a theme palette token.",
      },
    ]);
  });
});
