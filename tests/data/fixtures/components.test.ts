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
  IconButton: "inputs", InputLabel: "inputs", MenuItem: "navigation", Select: "inputs", Stack: "layout",
  TextField: "inputs", Tooltip: "data-display", Typography: "data-display",
};

const REQUIRED: Record<string, string[]> = {
  FormControlLabel: ["control"],
  Tooltip: ["children", "title"],
};

const SIX_NEW_CATEGORIES = ["MenuItem", "Select", "Stack", "TextField", "Tooltip", "Typography"];

const ALL_PROPS_FOR_NEW: Record<string, string[]> = {
  MenuItem: ["children", "disabled", "selected", "sx", "value"],
  Select: ["children", "label", "labelId", "multiple", "onChange", "sx", "value", "variant"],
  Stack: ["children", "direction", "divider", "spacing", "sx"],
  TextField: ["autoComplete", "defaultValue", "error", "fullWidth", "helperText", "label", "multiline", "onChange", "placeholder", "required", "size", "slotProps", "sx", "type", "value", "variant"],
  Tooltip: ["children", "placement", "title"],
  Typography: ["align", "children", "color", "component", "gutterBottom", "noWrap", "sx", "variant"],
};

const NEW_VALUES: Record<string, Record<string, string[]>> = {
  Select: { variant: ["filled", "outlined", "standard"] },
  TextField: { size: ["medium", "small"], variant: ["filled", "outlined", "standard"] },
  Typography: {
    variant: ["body1", "body2", "button", "caption", "h1", "h2", "h3", "h4", "h5", "h6", "inherit", "overline", "subtitle1", "subtitle2"],
  },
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
  MenuItem: ["AriaAttributes", "Attributes", "DOMAttributes", "HTMLAttributes", "RefAttributes"],
  Select: ["AriaAttributes", "Attributes", "DOMAttributes", "HTMLAttributes", "RefAttributes"],
  Stack: ["AriaAttributes", "Attributes", "DOMAttributes", "HTMLAttributes", "RefAttributes"],
  TextField: ["AriaAttributes", "Attributes", "DOMAttributes", "HTMLAttributes", "RefAttributes"],
  Tooltip: ["AriaAttributes", "Attributes", "DOMAttributes", "HTMLAttributes", "RefAttributes"],
  Typography: ["AriaAttributes", "Attributes", "DOMAttributes", "HTMLAttributes", "RefAttributes"],
};

describe("components fixture", () => {
  it("FR-008-1 components fixture parses with the schema", () => {
    const result = ComponentsFile.safeParse(raw);
    expect(result.success).toBe(true);
    expect(fixture.meta).toEqual({ muiVersion: "9.6.0", generatorVersion: 1, componentCount: 13 });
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
        REQUIRED[component.name] ?? [],
      );
      for (const [propName, values] of Object.entries(VALUES[component.name] ?? {})) {
        expect(component.props.find((p) => p.name === propName)?.values, `${component.name}.${propName}`).toEqual(
          values,
        );
      }
    }
  });

  it("FR-009-1 all 13 fixture components match specs/05 §7.1", () => {
    expect(fixture.meta.componentCount).toBe(13);
    expect(fixture.components.map((c) => c.name)).toEqual(Object.keys(CATEGORIES));
    const byName = Object.fromEntries(fixture.components.map((c) => [c.name, c]));
    for (const name of SIX_NEW_CATEGORIES) {
      const component = byName[name];
      expect(component?.category, name).toBe(CATEGORIES[name]);
      expect(component?.domAttributeSets, name).toEqual(DOM_ATTRIBUTE_SETS[name]);
      const names = component?.props.map((p) => p.name) ?? [];
      expect(names, name).toEqual(expect.arrayContaining(ALL_PROPS_FOR_NEW[name] ?? []));
      expect(component?.props.filter((p) => p.required).map((p) => p.name), name).toEqual(REQUIRED[name] ?? []);
      for (const [propName, values] of Object.entries(NEW_VALUES[name] ?? {})) {
        expect(component?.props.find((p) => p.name === propName)?.values, `${name}.${propName}`).toEqual(values);
      }
    }
    expect(byName.Tooltip?.props.find((p) => p.name === "children")?.required).toBe(true);
    expect(byName.Tooltip?.props.find((p) => p.name === "title")?.required).toBe(true);
    for (const name of SIX_NEW_CATEGORIES) {
      for (const example of byName[name]?.examples ?? []) {
        expect(checkExampleModule(example.code, { exportName: "Example", maxLines: 40 }), `${name}: ${example.title}`).toEqual([]);
      }
    }
  });

  it("FR-008-2 inheritsFrom, docsUrl, slots and defaults match the MUI 9.6.0 typings", () => {
    const byName = Object.fromEntries(fixture.components.map((c) => [c.name, c]));
    expect(byName.Button?.inheritsFrom).toBe("ButtonBase");
    expect(byName.Button?.docsUrl).toBe("https://mui.com/material-ui/react-button-group/");
    expect(byName.Checkbox?.inheritsFrom).toBe("ButtonBase");
    expect(byName.IconButton?.inheritsFrom).toBe("ButtonBase");
    expect(byName.Card?.inheritsFrom).toBe("Paper");
    expect(byName.InputLabel?.docsUrl).toBe("https://mui.com/material-ui/react-number-field/");
    expect(byName.Checkbox?.slots).toEqual([
      { name: "input", description: "The component that renders the input slot." },
      { name: "root", description: "The component that renders the root slot." },
    ]);
    expect(byName.FormControlLabel?.slots).toEqual([
      {
        name: "typography",
        description: "The component that renders the label. This is unused if `disableTypography` is true.",
      },
    ]);
    const defaults = (component: string, prop: string) =>
      byName[component]?.props.find((p) => p.name === prop)?.default;
    expect(defaults("Button", "color")).toBe("'primary'");
    expect(defaults("Button", "size")).toBe("'medium'");
    expect(defaults("Button", "variant")).toBe("'text'");
    expect(defaults("Button", "disabled")).toBe("false");
    expect(defaults("Checkbox", "color")).toBe("'primary'");
    expect(defaults("IconButton", "color")).toBe("'default'");
    expect(defaults("IconButton", "edge")).toBe("false");
    expect(defaults("FormControlLabel", "labelPlacement")).toBe("'end'");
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
