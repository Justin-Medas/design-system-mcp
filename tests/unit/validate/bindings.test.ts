import { parse } from "@babel/parser";
import type { File, JSXOpeningElement, Node } from "@babel/types";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { loadData } from "../../../src/data/load.js";
import { buildBindings, resolveElement } from "../../../src/validate/bindings.js";
import { walk } from "../../../src/validate/walk.js";

const { indexes } = loadData(resolve("tests/fixtures/data"));

function ast(code: string): File {
  return parse(code, { sourceType: "module", plugins: ["jsx", "typescript"] });
}

function sorted(values: Iterable<string>): string[] {
  return [...values].sort();
}

function resolveOpening(code: string) {
  const file = ast(code);
  const bindings = buildBindings(file);
  const openings: JSXOpeningElement[] = [];
  walk(file, {
    JSXOpeningElement: [
      (node: Node) => {
        if (node.type === "JSXOpeningElement") openings.push(node);
      },
    ],
  });
  const first = openings[0];
  if (!first) throw new Error("no JSX element in test code");
  return resolveElement(first.name, bindings, indexes);
}

describe("FR-040-1 bindings follow the specs/06 §4 table", () => {
  it("FR-040-1 named and aliased imports from @mui/material", () => {
    const b = buildBindings(ast("import { Button, TextField as Field } from '@mui/material';"));
    expect(Object.fromEntries(b.named)).toEqual({ Button: "Button", Field: "TextField" });
    expect(sorted(b.namespaces)).toEqual([]);
    expect(sorted(b.nonMui)).toEqual([]);
  });

  it("FR-040-1 default import from @mui/material/<Name>", () => {
    const b = buildBindings(
      ast("import Btn from '@mui/material/Button';\nimport Fld from '@mui/material/TextField';\nimport B from '@mui/material/Button/Button';"),
    );
    expect(Object.fromEntries(b.named)).toEqual({ Btn: "Button", Fld: "TextField" });
    expect(sorted(b.namespaces)).toEqual([]);
    expect(sorted(b.nonMui)).toEqual(["B"]);
  });

  it("FR-040-1 named import from @mui/material/<Name> is non-MUI, default import is bound", () => {
    const b = buildBindings(ast("import Button, { buttonClasses } from '@mui/material/Button';"));
    expect(Object.fromEntries(b.named)).toEqual({ Button: "Button" });
    expect(sorted(b.namespaces)).toEqual([]);
    expect(sorted(b.nonMui)).toEqual(["buttonClasses"]);
  });

  it("FR-040-1 default import from the bare @mui/material root is non-MUI, not a namespace", () => {
    const b = buildBindings(ast("import X from '@mui/material';"));
    expect(b.named.size).toBe(0);
    expect(sorted(b.namespaces)).toEqual([]);
    expect(sorted(b.nonMui)).toEqual(["X"]);
  });

  it("FR-040-1 namespace import from @mui/material", () => {
    const b = buildBindings(ast("import * as M from '@mui/material';"));
    expect(sorted(b.namespaces)).toEqual(["M"]);
    expect(b.named.size).toBe(0);
    expect(sorted(b.nonMui)).toEqual([]);
  });

  it("FR-040-1 lowercase subpath of @mui/material is ignored", () => {
    const b = buildBindings(ast("import { styled } from '@mui/material/styles';\nimport theme from '@mui/material/styles/createTheme';"));
    expect(b.named.size).toBe(0);
    expect(sorted(b.namespaces)).toEqual([]);
    expect(sorted(b.nonMui)).toEqual([]);
  });

  it("FR-040-1 type-only imports and type specifiers are ignored", () => {
    const b = buildBindings(
      ast("import type { ButtonProps } from '@mui/material';\nimport { type TextFieldProps, Button } from '@mui/material';\nimport type { X } from 'other';"),
    );
    expect(Object.fromEntries(b.named)).toEqual({ Button: "Button" });
    expect(sorted(b.namespaces)).toEqual([]);
    expect(sorted(b.nonMui)).toEqual([]);
  });

  it("FR-040-1 names from any other import are non-MUI", () => {
    const b = buildBindings(ast("import { Foo as Bar } from 'other-lib';\nimport Def from 'x';\nimport * as NS from 'y';"));
    expect(b.named.size).toBe(0);
    expect(sorted(b.namespaces)).toEqual([]);
    expect(sorted(b.nonMui)).toEqual(["Bar", "Def", "NS"]);
  });

  it("FR-040-1 a path that only contains @mui/material is an other import", () => {
    const b = buildBindings(ast("import Lbl from 'x/@mui/material/Label';\nimport s from 'x/@mui/material/styles';"));
    expect(b.named.size).toBe(0);
    expect(sorted(b.nonMui)).toEqual(["Lbl", "s"]);
  });

  it("FR-040-1 declarations of every listed kind are non-MUI, including destructuring", () => {
    const b = buildBindings(
      ast(
        [
          "const a = 1;",
          "const { b, c: d, ...e } = obj;",
          "const [f, , g = 1, ...h] = arr;",
          "function i() { const j = 2; }",
          "class K {}",
          "type L = string;",
          "interface M {}",
          "enum N { X }",
        ].join("\n"),
      ),
    );
    expect(b.named.size).toBe(0);
    expect(sorted(b.nonMui)).toEqual(["K", "L", "M", "N", "a", "b", "d", "e", "f", "g", "h", "i", "j"]);
  });
});

describe("FR-040-2 element name resolution rules", () => {
  it("FR-040-2 imported MUI name resolves to its export, curated when it has props data", () => {
    expect(resolveOpening("import { Button } from '@mui/material';\n<Button />")).toEqual({
      kind: "mui", name: "Button", curated: true, exported: true,
    });
  });

  it("FR-040-2 exported name without props data is not curated", () => {
    expect(resolveOpening("import { ButtonBase } from '@mui/material';\n<ButtonBase />")).toEqual({
      kind: "mui", name: "ButtonBase", curated: false, exported: true,
    });
  });

  it("FR-040-2 imported name that is not exported is reported as not exported", () => {
    expect(resolveOpening("import { Buton } from '@mui/material';\n<Buton />")).toEqual({
      kind: "mui", name: "Buton", curated: false, exported: false,
    });
  });

  it("FR-040-2 aliased import resolves to the MUI export name", () => {
    expect(resolveOpening("import { Button as Btn } from '@mui/material';\n<Btn />")).toEqual({
      kind: "mui", name: "Button", curated: true, exported: true,
    });
  });

  it("FR-040-2 unbound capitalized curated name resolves as an implicit import", () => {
    expect(resolveOpening("<Button />")).toEqual({ kind: "mui", name: "Button", curated: true, exported: true });
  });

  it("FR-040-2 unbound capitalized name that is not curated is not MUI", () => {
    expect(resolveOpening("<Buton />")).toBeUndefined();
  });

  it("FR-040-2 namespace member resolves to the property name", () => {
    expect(resolveOpening("import * as M from '@mui/material';\n<M.Button />")).toEqual({
      kind: "mui", name: "Button", curated: true, exported: true,
    });
  });

  it("FR-040-2 member of an unbound name is not MUI", () => {
    expect(resolveOpening("<M.Button />")).toBeUndefined();
  });

  it("FR-040-2 member of a member is not MUI", () => {
    expect(resolveOpening("import * as M from '@mui/material';\n<M.Button.Extra />")).toBeUndefined();
  });

  it("FR-040-2 a namespace name used as an element is not MUI", () => {
    expect(resolveOpening("import * as M from '@mui/material';\n<M />")).toBeUndefined();
  });

  it("FR-040-2 lowercase unbound name is an intrinsic element", () => {
    expect(resolveOpening("<input />")).toEqual({ kind: "intrinsic", name: "input" });
  });

  it("FR-040-2 lowercase name imported from @mui/material resolves as an intrinsic element", () => {
    expect(resolveOpening("import { Button } from '@mui/material';\n<button />")).toEqual({
      kind: "intrinsic", name: "button",
    });
  });

  it("FR-040-2 a local declaration shadows the curated name and is not MUI", () => {
    expect(resolveOpening("const Button = () => null;\n<Button />")).toBeUndefined();
  });

  it("FR-040-2 a name from another package is not MUI", () => {
    expect(resolveOpening("import { Button } from 'other-lib';\n<Button />")).toBeUndefined();
  });

  it("FR-040-2 a name that starts with neither a letter nor an uppercase letter is not MUI", () => {
    expect(resolveOpening("<_foo />")).toBeUndefined();
  });

  it("FR-040-2 a namespaced JSX name is not MUI", () => {
    expect(resolveOpening("<svg:rect />")).toBeUndefined();
  });
});
