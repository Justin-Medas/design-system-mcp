import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ComponentsFile } from "../../../src/data/schemas.js";
import { checkExampleModule } from "../../helpers/example-checks.js";

const raw: unknown = JSON.parse(readFileSync("tests/fixtures/data/components.json", "utf8"));
const fixture = ComponentsFile.parse(raw);

const EXPORTS = [
  "Box", "Button", "ButtonBase", "ButtonProps", "Card", "Checkbox", "CssBaseline", "FormControlLabel", "IconButton",
  "InputLabel", "MenuItem", "Paper", "Select", "Stack", "TextField", "TextFieldProps", "ThemeProvider", "Tooltip",
  "Typography", "createTheme", "styled", "useTheme",
];

const DOM_SETS = {
  AriaAttributes: ["aria-describedby", "aria-label", "aria-labelledby", "aria-live"],
  Attributes: ["key"],
  ButtonHTMLAttributes: ["disabled", "form", "name", "type", "value"],
  DOMAttributes: ["children", "onBlur", "onChange", "onClick", "onFocus", "onKeyDown"],
  HTMLAttributes: ["className", "hidden", "id", "lang", "role", "style", "tabIndex", "title"],
  LabelHTMLAttributes: ["form", "htmlFor"],
  RefAttributes: ["ref"],
};

const CATEGORIES: Record<string, string> = {
  Box: "layout", Button: "inputs", Card: "surfaces", Checkbox: "inputs", FormControlLabel: "inputs",
  IconButton: "inputs", InputLabel: "inputs",
};

const PROPS: Record<string, string[]> = {
  Box: ["children", "component", "sx"],
  Button: ["children", "color", "disabled", "endIcon", "fullWidth", "href", "size", "startIcon", "sx", "variant"],
  Card: ["children", "raised", "sx"],
  Checkbox: ["checked", "color", "defaultChecked", "disabled", "onChange", "slotProps", "sx"],
  FormControlLabel: ["control", "disabled", "label", "labelPlacement", "sx"],
  IconButton: ["children", "color", "disabled", "edge", "size", "sx"],
  InputLabel: ["children", "shrink", "sx"],
};

const VALUES: Record<string, Record<string, string[]>> = {
  Button: {
    color: ["error", "info", "inherit", "primary", "secondary", "success", "warning"],
    size: ["large", "medium", "small"],
    variant: ["contained", "outlined", "text"],
  },
  Checkbox: { color: ["default", "error", "info", "primary", "secondary", "success", "warning"] },
  FormControlLabel: { labelPlacement: ["bottom", "end", "start", "top"] },
  IconButton: {
    color: ["default", "error", "info", "inherit", "primary", "secondary", "success", "warning"],
    edge: ["end", "start"],
    size: ["large", "medium", "small"],
  },
};

const DOM_ATTRIBUTE_SETS: Record<string, string[]> = {
  Box: ["AriaAttributes", "Attributes", "DOMAttributes", "HTMLAttributes", "RefAttributes"],
  Button: ["AriaAttributes", "Attributes", "ButtonHTMLAttributes", "DOMAttributes", "HTMLAttributes", "RefAttributes"],
  Card: ["AriaAttributes", "Attributes", "DOMAttributes", "HTMLAttributes", "RefAttributes"],
  Checkbox: ["AriaAttributes", "Attributes", "DOMAttributes", "HTMLAttributes", "RefAttributes"],
  FormControlLabel: ["AriaAttributes", "Attributes", "DOMAttributes", "HTMLAttributes", "RefAttributes"],
  IconButton: ["AriaAttributes", "Attributes", "ButtonHTMLAttributes", "DOMAttributes", "HTMLAttributes", "RefAttributes"],
  InputLabel: ["AriaAttributes", "Attributes", "DOMAttributes", "HTMLAttributes", "LabelHTMLAttributes", "RefAttributes"],
};

describe("components fixture", () => {
  it("FR-008-1 components fixture parses with the schema", () => {
    const result = ComponentsFile.safeParse(raw);
    expect(result.success).toBe(true);
    expect(fixture.meta).toEqual({ muiVersion: "9.6.0", generatorVersion: 1, componentCount: 7 });
    expect(fixture.components.map((c) => c.name)).toEqual(Object.keys(CATEGORIES));
  });

  it("FR-008-2 exports, attribute sets and the first seven components match specs/05 §7.1", () => {
    expect(fixture.exports).toEqual(EXPORTS);
    expect(fixture.domAttributeSets).toEqual(DOM_SETS);
    for (const component of fixture.components) {
      expect(component.category, component.name).toBe(CATEGORIES[component.name]);
      expect(component.domAttributeSets, component.name).toEqual(DOM_ATTRIBUTE_SETS[component.name]);
      const names = component.props.map((p) => p.name);
      expect(names, component.name).toEqual(expect.arrayContaining(PROPS[component.name] ?? []));
      expect(component.props.filter((p) => p.required).map((p) => p.name), component.name).toEqual(
        component.name === "FormControlLabel" ? ["control"] : [],
      );
      for (const [propName, values] of Object.entries(VALUES[component.name] ?? {})) {
        expect(component.props.find((p) => p.name === propName)?.values, `${component.name}.${propName}`).toEqual(
          values,
        );
      }
    }
  });

  it("FR-008-3 fixture examples follow the example module rules", () => {
    for (const component of fixture.components) {
      for (const example of component.examples) {
        const violations = checkExampleModule(example.code, { exportName: "Example", maxLines: 40 });
        expect(violations, `${component.name}: ${example.title}`).toEqual([]);
      }
    }
  });
});
