import { z } from "zod";
import type { DataSet } from "../data/load.js";
import { Category, Example, Prop, Slot } from "../data/schemas.js";
import { ToolError } from "../errors.js";
import { didYouMean } from "../search/did-you-mean.js";

// specs/01 §5 input.
const Input = z.strictObject({
  name: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .meta({ description: "Component name, for example 'Button' or 'TextField'." }),
});

// specs/01 §5 output.
const Output = z.object({
  name: z.string(),
  import: z.string(),
  category: Category,
  summary: z.string(),
  docsUrl: z.string().nullable(),
  inheritsFrom: z.string().nullable(),
  props: z.array(Prop),
  variants: z.record(z.string(), z.array(z.string())),
  domAttributeSets: z.array(z.string()),
  slots: z.array(Slot),
  a11yNotes: z.array(z.string()),
  examples: z.array(Example),
  muiVersion: z.string(),
});

const MUI_PREFIX = "@mui/material/";

// specs/01 §5 name matching: trim, strip a leading @mui/material/, strip a leading < and a
// trailing /> or >, trim again.
function matchedName(raw: string): string {
  let name = raw.trim();
  if (name.startsWith(MUI_PREFIX)) {
    name = name.slice(MUI_PREFIX.length);
  }
  if (name.startsWith("<")) {
    name = name.slice(1);
  }
  if (name.endsWith("/>")) {
    name = name.slice(0, -2);
  } else if (name.endsWith(">")) {
    name = name.slice(0, -1);
  }
  return name.trim();
}

// specs/01 §5 `variants`: every prop with `values`, keyed by prop name. Props are already sorted.
function variantsOf(props: readonly z.output<typeof Prop>[]): Record<string, string[]> {
  const variants: Record<string, string[]> = {};
  for (const prop of props) {
    if (prop.values !== undefined) {
      variants[prop.name] = prop.values;
    }
  }
  return variants;
}

// specs/01 §5 NOT_FOUND messages, with the tail shared by both cases.
function notFoundTail(suggestions: readonly string[]): string {
  return suggestions.length > 0
    ? `Did you mean: ${suggestions.join(", ")}?`
    : "Use list_components to see available components.";
}

// specs/01 §5 and specs/04 §5.1: get_component. Pure; reads only the loaded data.
export const getComponent = {
  name: "get_component",
  title: "Get component API",
  description:
    "Get the full API of one Material UI component: import line, props with types, defaults and allowed values, slots, accessibility notes and short examples. The name is case-insensitive. Unknown names return close matches.",
  input: Input,
  output: Output,
  handler: (
    input: z.output<typeof Input>,
    ctx: { data: DataSet },
  ): z.output<typeof Output> => {
    const name = matchedName(input.name);
    const key = name.toLowerCase();
    const component = ctx.data.indexes.componentByLowerName.get(key);
    if (component !== undefined) {
      return {
        name: component.name,
        import: component.import,
        category: component.category,
        summary: component.summary,
        docsUrl: component.docsUrl,
        inheritsFrom: component.inheritsFrom,
        props: component.props,
        variants: variantsOf(component.props),
        domAttributeSets: component.domAttributeSets,
        slots: component.slots,
        a11yNotes: component.a11yNotes,
        examples: component.examples,
        muiVersion: ctx.data.components.meta.muiVersion,
      };
    }
    const suggestions = didYouMean(
      name,
      ctx.data.components.components.map((c) => c.name),
    );
    const exported = [...ctx.data.indexes.exportNames].find((e) => e.toLowerCase() === key);
    if (exported !== undefined) {
      throw new ToolError(
        "NOT_FOUND",
        `'${exported}' is exported by @mui/material but is not documented by this server. ${notFoundTail(suggestions)}`,
        { field: "name", suggestions },
      );
    }
    throw new ToolError(
      "NOT_FOUND",
      `No component named '${name}'. ${notFoundTail(suggestions)}`,
      { field: "name", suggestions },
    );
  },
};
