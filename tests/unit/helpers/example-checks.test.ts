import { describe, expect, it } from "vitest";
import { checkExampleModule, muiNamedImports } from "../../helpers/example-checks.js";

const OPTIONS = { exportName: "LoginPattern", maxLines: 250 };

const compliant = `import { useState } from "react";
import { Button, Stack } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";

const rows = [{ id: 1, amount: 10 }];
const stamp = new Date('2026-11-30');

export default function LoginPattern() {
  const [count, setCount] = useState(rows.length);
  return <Stack><Button startIcon={<AddIcon />}>{count}</Button></Stack>;
}
`;

const wrap = (statement: string): string =>
  `export default function LoginPattern() {\n  ${statement}\n  return null;\n}\n`;

describe("example-checks helpers", () => {
  it("FR-007-1 muiNamedImports returns capitalized named MUI imports only", () => {
    const code = `import type { ButtonProps } from "@mui/material";
import { Stack, Button as PrimaryButton, useTheme, styled, type TextFieldProps } from "@mui/material";
import { Box, Button } from "@mui/material";
import { Typography, Stack as Again } from "@mui/material";
import Paper from "@mui/material/Paper";
import Default from "@mui/material";
import { useState } from "react";
import AddIcon, { SvgIcon } from "@mui/icons-material/Add";
import { Zed } from "./local";
`;
    expect(muiNamedImports(code)).toEqual(["Box", "Button", "Stack", "Typography"]);
  });

  it("FR-007-2 accepts a compliant module", () => {
    expect(checkExampleModule(compliant, OPTIONS)).toEqual([]);
  });

  it("FR-007-2 reports the default export name", () => {
    const expected = [{ rule: 1, message: "default export must be a function component named LoginPattern" }];
    expect(checkExampleModule("export const x = 1;\n", OPTIONS)).toEqual(expected);
    expect(checkExampleModule("export default function Other() {\n  return null;\n}\n", OPTIONS)).toEqual(expected);
    expect(checkExampleModule("export default () => null;\n", OPTIONS)).toEqual(expected);
  });

  it("FR-007-2 reports disallowed import sources and forms", () => {
    expect(checkExampleModule(`import { Card } from "@mui/system";\n${compliant}`, OPTIONS)).toEqual([
      { rule: 2, message: 'import from "@mui/system" is not allowed' },
    ]);
    expect(checkExampleModule(`import Button from "@mui/material";\n${compliant}`, OPTIONS)).toEqual([
      { rule: 2, message: 'default import from "@mui/material" is not allowed; use named imports' },
    ]);
    expect(checkExampleModule(`import Button from "@mui/material/Button";\n${compliant}`, OPTIONS)).toEqual([
      { rule: 2, message: 'import from "@mui/material/Button" is not allowed' },
    ]);
    expect(checkExampleModule(`import { Add } from "@mui/icons-material/Add";\n${compliant}`, OPTIONS)).toEqual([
      { rule: 2, message: 'named import from "@mui/icons-material/Add" is not allowed; use a default import' },
    ]);
  });

  it("FR-007-2 reports fetch, Date.now, argument-less new Date and Math.random", () => {
    expect(checkExampleModule(wrap('fetch("/api/rows");'), OPTIONS)).toEqual([
      { rule: 3, message: "fetch() is not allowed" },
    ]);
    expect(checkExampleModule(wrap("const t = Date.now();"), OPTIONS)).toEqual([
      { rule: 3, message: "Date.now() is not allowed" },
    ]);
    expect(checkExampleModule(wrap("const d = new Date();"), OPTIONS)).toEqual([
      { rule: 3, message: "new Date() without arguments is not allowed" },
    ]);
    expect(checkExampleModule(wrap("const r = Math.random();"), OPTIONS)).toEqual([
      { rule: 3, message: "Math.random() is not allowed" },
    ]);
    expect(checkExampleModule(wrap("const d = new Date('2026-11-30');"), OPTIONS)).toEqual([]);
  });

  it("FR-007-2 allows other Math, Date and member calls and new Map or Set", () => {
    expect(checkExampleModule(wrap("const a = Math.round(1.5);"), OPTIONS)).toEqual([]);
    expect(checkExampleModule(wrap("const b = Math.max(1, 2);"), OPTIONS)).toEqual([]);
    expect(checkExampleModule(wrap("const c = Date.UTC(2026, 10, 30);"), OPTIONS)).toEqual([]);
    expect(checkExampleModule(wrap("const d = x.now();"), OPTIONS)).toEqual([]);
    expect(checkExampleModule(wrap("const e = x.random();"), OPTIONS)).toEqual([]);
    expect(checkExampleModule(wrap("const m = new Map();"), OPTIONS)).toEqual([]);
    expect(checkExampleModule(wrap("const s = new Set();"), OPTIONS)).toEqual([]);
  });

  it("FR-007-2 reports a mixed default and named MUI import once", () => {
    expect(checkExampleModule(`import Default, { Button } from "@mui/material";\nexport default function LoginPattern() {\n  return null;\n}\n`, OPTIONS)).toEqual([
      { rule: 2, message: 'default import from "@mui/material" is not allowed; use named imports' },
    ]);
  });

  it("FR-007-2 reports a mixed default and named icon import once", () => {
    expect(
      checkExampleModule(`import AddIcon, { Other } from "@mui/icons-material/Add";\nexport default function LoginPattern() {\n  return null;\n}\n`, OPTIONS),
    ).toEqual([{ rule: 2, message: 'named import from "@mui/icons-material/Add" is not allowed; use a default import' }]);
  });

  it("FR-007-2 reports a nested icon path as a disallowed import", () => {
    expect(checkExampleModule(`import AddIcon from "@mui/icons-material/esm/Add";\nexport default function LoginPattern() {\n  return null;\n}\n`, OPTIONS)).toEqual([
      { rule: 2, message: 'import from "@mui/icons-material/esm/Add" is not allowed' },
    ]);
  });

  it("FR-007-2 reports too many lines", () => {
    const module = "export default function LoginPattern() {\n  return null;\n}\n";
    expect(checkExampleModule(module, { exportName: "LoginPattern", maxLines: 3 })).toEqual([]);
    expect(checkExampleModule(module, { exportName: "LoginPattern", maxLines: 2 })).toEqual([
      { rule: 7, message: "module has 3 lines; maximum is 2" },
    ]);
  });
});
