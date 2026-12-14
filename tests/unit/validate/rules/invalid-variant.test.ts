import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { loadData } from "../../../../src/data/load.js";
import { validate } from "../../../../src/validate/index.js";
import { invalidVariant } from "../../../../src/validate/rules/invalid-variant.js";

const data = loadData(resolve("tests/fixtures/data"));
const run = (code: string) => validate(code, data, [invalidVariant]).issues;

describe("invalid-variant", () => {
  it.each([
    ["string attribute", "<Button variant=\"big\">Go</Button>"],
    ["string in braces", "<Button variant={'big'}>Go</Button>"],
    ["template literal", "<Button variant={`big`}>Go</Button>"],
    ["size value", "<Button size=\"huge\">Go</Button>"],
  ])("AC-VC-4 invalid-variant reported: %s", (_n, code) => {
    const issues = run(code);
    expect(issues).toHaveLength(1);
    expect(issues[0]?.rule).toBe("invalid-variant");
  });

  it.each([
    ["variable value", "<Button variant={v} />"],
    ["allowed value", "<Button variant=\"text\" />"],
    ["prop without values", "<Button label=\"x\" />"],
    ["template with expression", "<Button variant={`${v}`} />"],
    ["uncurated MUI export", "import { Paper } from '@mui/material';\n<Paper variant=\"big\" />"],
    ["spread attribute", "<Button {...p} variant=\"text\" />"],
    ["valueless attribute", "<Button variant />"],
    ["namespaced attribute", "<Button xlink:href=\"x\" />"],
    ["local component named Button", "function Button() { return null; }\n<Button variant=\"big\" />"],
  ])("AC-VC-4 invalid-variant not reported: %s", (_n, code) => {
    expect(run(code)).toEqual([]);
  });

  it("AC-VC-4 invalid-variant runs with a component attribute", () => {
    expect(run("<Button component={Link} variant=\"big\" />")).toHaveLength(1);
  });

  it("FR-042-2 position, message and fix", () => {
    expect(run("<Button variant=\"big\">Go</Button>")).toEqual([
      {
        rule: "invalid-variant",
        severity: "error",
        line: 1,
        column: 17,
        message: "'big' is not a valid value for Button prop 'variant'. Allowed: contained, outlined, text.",
        fix: "Use one of: contained, outlined, text.",
      },
    ]);
    expect(run("<Button variant={'big'} />")[0]).toMatchObject({ column: 18 });
    expect(run("<Button variant=\"tex\" />")[0]?.fix).toBe("Use 'text'.");
    expect(run("<Button size=\"huge\" />")[0]?.message).toBe(
      "'huge' is not a valid value for Button prop 'size'. Allowed: large, medium, small.",
    );
  });
});
