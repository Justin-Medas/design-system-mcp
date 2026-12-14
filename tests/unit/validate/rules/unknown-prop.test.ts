import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { loadData } from "../../../../src/data/load.js";
import { validate } from "../../../../src/validate/index.js";
import { unknownProp } from "../../../../src/validate/rules/unknown-prop.js";

const data = loadData(resolve("tests/fixtures/data"));
const run = (code: string) => validate(code, data, [unknownProp]).issues;

describe("unknown-prop", () => {
  it.each([
    ["colour on Button", "<Button colour=\"x\">Go</Button>"],
    ["misspelt variant on Button", "<Button variantt=\"text\">Go</Button>"],
    ["aliased element", "import { Button as B } from '@mui/material';\n<B colour=\"x\" />"],
    ["namespace element", "import * as M from '@mui/material';\n<M.Button colour=\"x\" />"],
  ])("AC-VC-4 unknown-prop reported: %s", (_n, code) => {
    const issues = run(code);
    expect(issues).toHaveLength(1);
    expect(issues[0]?.rule).toBe("unknown-prop");
  });

  it.each([
    ["aria-label", "<Button aria-label=\"x\" />"],
    ["data-testid", "<Button data-testid=\"x\" />"],
    ["onClick", "<Button onClick={f} />"],
    ["className", "<Button className=\"x\" />"],
    ["key", "<Button key=\"x\" />"],
    ["ref", "<Button ref={r} />"],
    ["sx", "<Button sx={{}} />"],
    ["polymorphic component", "import { Link } from 'x';\n<Button component={Link} colour=\"x\" />"],
    ["uncurated MUI export", "import { Paper } from '@mui/material';\n<Paper colour=\"x\" />"],
    ["local component named Button", "function Button() { return null; }\n<Button colour=\"x\" />"],
    ["spread attribute only", "<Button {...p} />"],
    ["namespaced attribute", "<Button xlink:href=\"x\" />"],
    ["unknown aria name is still not reported", "<Button aria-foo=\"x\" />"],
  ])("AC-VC-4 unknown-prop not reported: %s", (_n, code) => {
    expect(run(code)).toEqual([]);
  });

  it("FR-042-1 key, ref, children and aria-* are allowed without AriaAttributes", () => {
    const props = [...(data.indexes.propsByComponent.get("Button")?.keys() ?? [])];
    const narrow = {
      ...data,
      indexes: {
        ...data.indexes,
        allowedAttributes: new Map([["Button", new Set(props.filter((p) => p !== "children"))]]),
      },
    };
    const issues = validate(
      "<Button key=\"a\" ref={r} children=\"x\" aria-foo=\"y\" colour=\"z\" />",
      narrow,
      [unknownProp],
    ).issues;
    expect(issues.map((i) => i.message)).toEqual(["Button does not accept prop 'colour'."]);
  });

  it("FR-042-1 position, message and fix", () => {
    expect(run("<Button colour=\"x\">Go</Button>")).toEqual([
      {
        rule: "unknown-prop",
        severity: "error",
        line: 1,
        column: 9,
        message: "Button does not accept prop 'colour'.",
        fix: "Did you mean 'color'?",
      },
    ]);
    expect(run("<Button variantt=\"text\" />")[0]?.fix).toBe("Did you mean 'variant'?");
    expect(run("<Button qqqqqqqqqq=\"x\" />")).toEqual([
      {
        rule: "unknown-prop",
        severity: "error",
        line: 1,
        column: 9,
        message: "Button does not accept prop 'qqqqqqqqqq'.",
        fix: "See get_component('Button') for the props it accepts.",
      },
    ]);
  });

  it("FR-042-1 spread does not hide explicit attributes and each bad attribute is reported", () => {
    const issues = run("<Button {...p} colour=\"x\" fulllWidth />");
    expect(issues.map((i) => [i.column, i.message])).toEqual([
      [16, "Button does not accept prop 'colour'."],
      [27, "Button does not accept prop 'fulllWidth'."],
    ]);
  });
});
