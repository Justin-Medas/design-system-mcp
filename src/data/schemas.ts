import { z } from "zod";

export const Category = z.enum([
  "inputs",
  "navigation",
  "data-display",
  "feedback",
  "layout",
  "surfaces",
]);
export const TOKEN_GROUPS = [
  "palette",
  "spacing",
  "typography",
  "breakpoints",
  "shape",
  "shadows",
] as const;
export const TokenGroup = z.enum(TOKEN_GROUPS);
export const Mode = z.enum(["light", "dark"]);

const schemaKey = { $schema: z.string().optional() };

const isSortedUnique = (items: readonly string[]): boolean =>
  items.every((item, i) => i === 0 || (items[i - 1] as string) < item);

const sortedUnique = (what: string) => (items: string[], ctx: z.core.$RefinementCtx<string[]>) => {
  if (!isSortedUnique(items)) {
    ctx.addIssue({ code: "custom", message: `${what} must be sorted by code point and unique` });
  }
};

const byName = (what: string) =>
  (items: { name: string }[], ctx: z.core.$RefinementCtx<{ name: string }[]>) => {
    if (!isSortedUnique(items.map((i) => i.name))) {
      ctx.addIssue({ code: "custom", message: `${what} must be sorted by name and unique` });
    }
  };

const summary = z
  .string()
  .min(20)
  .max(200)
  .refine((s) => s.endsWith("."), { message: "summary must end with '.'" });
const keyword = z.string().regex(/^[a-z0-9][a-z0-9 -]{0,29}$/);
const keywords = z
  .array(keyword)
  .max(15)
  .refine((k) => new Set(k).size === k.length, { message: "keywords must be unique" });
const a11yNotes = z.array(z.string().min(10).max(300)).min(1).max(8);
export const Example = z.object({
  title: z.string().min(3).max(80),
  code: z.string().min(1).max(4000),
});
const examples = z.array(Example).min(1).max(3);

export const Prop = z
  .object({
    name: z.string().min(1),
    type: z
      .string()
      .min(1)
      .max(300)
      .refine((s) => !s.includes("\n"), { message: "type must be one line" }),
    required: z.boolean(),
    default: z.string().optional(),
    description: z
      .string()
      .max(500)
      .refine((s) => !s.includes("\n"), { message: "description must be one line" }),
    values: z.array(z.string()).min(1).superRefine(sortedUnique("values")).optional(),
    deprecated: z.literal(true).optional(),
    deprecationNote: z.string().optional(),
  })
  .refine((p) => p.deprecationNote === undefined || p.deprecated === true, {
    message: "deprecationNote requires deprecated",
  });

export const Slot = z.object({
  name: z.string().min(1),
  description: z.string().max(300),
});

export const Component = z
  .object({
    name: z.string().regex(/^[A-Z][A-Za-z0-9]*$/),
    import: z.string(),
    category: Category,
    summary,
    keywords,
    docsUrl: z.string().startsWith("https://mui.com/").nullable(),
    inheritsFrom: z.string().nullable(),
    props: z.array(Prop).min(1).superRefine(byName("props")),
    domAttributeSets: z.array(z.string()).superRefine(sortedUnique("domAttributeSets")),
    slots: z.array(Slot).superRefine(byName("slots")),
    a11yNotes,
    examples,
  })
  .refine((c) => c.import === `import ${c.name} from '@mui/material/${c.name}';`, {
    message: "import must be \"import <name> from '@mui/material/<name>';\"",
    path: ["import"],
  });

export const ComponentsFile = z.object({
  ...schemaKey,
  meta: z.object({
    muiVersion: z.string().regex(/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/),
    generatorVersion: z.number().int(),
    componentCount: z.number().int(),
  }),
  exports: z.array(z.string()).superRefine(sortedUnique("exports")),
  domAttributeSets: z
    .record(z.string(), z.array(z.string()).superRefine(sortedUnique("set")))
    .refine((r) => Object.keys(r).every((k, i, a) => i === 0 || (a[i - 1] as string) < k), {
      message: "domAttributeSets keys must be sorted in code-point order",
    }),
  components: z.array(Component).min(1).superRefine(byName("components")),
});

export const Token = z.object({
  path: z.string().min(1),
  value: z.union([z.string(), z.number()]),
  usage: z.string().min(10).max(200),
});

const tokenList = z
  .array(Token)
  .min(1)
  .refine((l) => new Set(l.map((t) => t.path)).size === l.length, {
    message: "token paths must be unique within a group",
  });
const groupsInOrder = z.custom<object>(
  (v) =>
    typeof v === "object" &&
    v !== null &&
    Object.keys(v).join(",") === TOKEN_GROUPS.join(","),
  { message: `groups must be exactly ${TOKEN_GROUPS.join(", ")} in that order` },
);
const ModeTokens = groupsInOrder.pipe(
  z.object({
    palette: tokenList,
    spacing: tokenList,
    typography: tokenList,
    breakpoints: tokenList,
    shape: tokenList,
    shadows: tokenList,
  }),
);

export const TokensFile = z.object({
  ...schemaKey,
  meta: z.object({
    muiVersion: z.string().regex(/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/),
    generatorVersion: z.number().int(),
  }),
  modes: z.object({ light: ModeTokens, dark: ModeTokens }),
});

export const CurationFile = z.object({
  ...schemaKey,
  components: z.record(
    z.string().regex(/^[A-Z][A-Za-z0-9]*$/),
    z.object({ category: Category, summary, keywords, a11yNotes, examples }),
  ),
});

export const TokenUsageFile = z.object({
  ...schemaKey,
  rules: z.array(z.object({ match: z.string().min(1), usage: z.string().min(10).max(200) })),
});

export const SCHEMA_FILES = {
  "components.schema.json": ComponentsFile,
  "tokens.schema.json": TokensFile,
  "curation.schema.json": CurationFile,
  "token-usage.schema.json": TokenUsageFile,
} as const;
