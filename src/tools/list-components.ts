import { z } from "zod";
import type { DataSet } from "../data/load.js";
import { Category } from "../data/schemas.js";
import { filterComponents } from "../search/component-filter.js";

// specs/01 §4 input.
const Input = z.strictObject({
  category: Category.optional().meta({ description: "Only components in this category." }),
  query: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .optional()
    .meta({
      description:
        "Words to match against component names, summaries and keywords, for example 'date' or 'button'.",
    }),
});

const ComponentSummary = z.object({
  name: z.string(),
  category: Category,
  summary: z.string(),
});

// specs/01 §4 output.
const Output = z.object({
  total: z.number(),
  components: z.array(ComponentSummary),
});

// specs/01 §4 and specs/07 §5.
export const listComponents = {
  name: "list_components",
  title: "List components",
  description:
    "List the Material UI components this design system documents, each with its category and a one-line summary. Filter by category (inputs, navigation, data-display, feedback, layout, surfaces), by a text query, or both. Call get_component for props and examples.",
  input: Input,
  output: Output,
  handler: (input: z.output<typeof Input>, ctx: { data: DataSet }): z.output<typeof Output> => {
    const matched = filterComponents(ctx.data.components.components, {
      category: input.category,
      query: input.query,
    });
    const components = matched.map((component) => ({
      name: component.name,
      category: component.category,
      summary: component.summary,
    }));
    return { total: components.length, components };
  },
};
