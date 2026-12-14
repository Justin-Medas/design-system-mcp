import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { loadData } from "../../../../src/data/load.js";
import { validate } from "../../../../src/validate/index.js";
import { unknownComponent } from "../../../../src/validate/rules/unknown-component.js";

const data = loadData(resolve("tests/fixtures/data"));
const run = (code: string) => validate(code, data, [unknownComponent]).issues;

describe("unknown-component", () => {
  it("AC-VC-4 unknown-component reported: named import", () => {
    const issues = run("import { Buton } from '@mui/material';");
    expect(issues).toHaveLength(1);
    expect(issues[0]?.rule).toBe("unknown-component");
  });

  it("AC-VC-4 unknown-component reported: default import", () => {
    const issues = run("import Buton from '@mui/material/Buton';");
    expect(issues).toHaveLength(1);
    expect(issues[0]?.rule).toBe("unknown-component");
  });

  it.each([
    ["aliased export", "import { Button as B } from '@mui/material';"],
    ["styled", "import { styled } from '@mui/material';"],
    ["type import", "import type { Foo } from '@mui/material';"],
    ["inline type specifier", "import { type Foo } from '@mui/material';"],
    ["styles path", "import { useTheme } from '@mui/material/styles';"],
    ["unimported element", "const a = <Buton />;"],
    ["other package", "import { Foo } from 'other';"],
    ["known default import", "import Button from '@mui/material/Button';"],
  ])("AC-VC-4 unknown-component not reported: %s", (_n, code) => {
    expect(run(code)).toEqual([]);
  });

  it("FR-041-1 position, message and fix", () => {
    expect(run("import { Buton } from '@mui/material';")).toEqual([
      {
        rule: "unknown-component",
        severity: "error",
        line: 1,
        column: 10,
        message: "'Buton' is not exported by @mui/material.",
        fix: "Did you mean 'Button'?",
      },
    ]);
    expect(run("import Buton from '@mui/material/Buton';")).toEqual([
      {
        rule: "unknown-component",
        severity: "error",
        line: 1,
        column: 19,
        message: "'Buton' is not exported by @mui/material.",
        fix: "Did you mean 'Button'?",
      },
    ]);
    expect(run("import { Paperr } from '@mui/material';")[0]?.fix).toBe("Did you mean 'Paper'?");
    expect(run("import { ButtonBas } from '@mui/material';")[0]?.fix).toBe("Did you mean 'Button'?");
    const none = run("import { Qqqqqqqqqq } from '@mui/material';");
    expect(none).toHaveLength(1);
    expect(none[0]).not.toHaveProperty("fix");
  });
});
