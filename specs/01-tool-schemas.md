# 01 Tool schemas

Five tools, all read-only, all answered from data loaded at startup, with no network or LLM calls. Inputs are validated with Zod inside the server's own dispatcher (`04` §5.3).

## 1. Tool list

`tools/list` returns exactly these five, in this order:

| # | `name` | `title` |
|---|---|---|
| 1 | `list_components` | List components |
| 2 | `get_component` | Get component API |
| 3 | `get_tokens` | Get theme tokens |
| 4 | `recommend_pattern` | Recommend screen pattern |
| 5 | `validate_code` | Validate MUI code |

Each tool's `description` is the exact text in its section below. Field descriptions are attached with Zod `.meta({ description })` so they appear in the JSON Schema the model sees. Input JSON Schemas are generated with `z.toJSONSchema(schema, { io: "input" })` so fields with defaults show as optional.

## 2. Common rules

1. Input objects are strict: an unknown field is an `INVALID_INPUT` error with rule `unknown_field`.
2. Strings are trimmed before length checks. A string that is empty after trimming fails `min_length`. For `validate_code` the trim is used only for that check: the code is validated exactly as sent, so issue positions match the caller's text, and `max_bytes` is measured on the code as sent.
3. Output objects never contain `undefined`; optional fields are omitted.
4. Arrays in outputs have a defined order (stated per tool). Nothing depends on object key insertion order except where `05` fixes it.
5. `Category`, `TokenGroup`, `Mode` are the enums in `05`.

## 3. Results

### 3.1 Success

```jsonc
{
  "structuredContent": { /* the output object */ },
  "content": [{ "type": "text", "text": "<JSON.stringify(output object), no indentation>" }]
}
```

`isError` is omitted. `structuredContent` and the parsed text are deep-equal (AC-SRV-8).

### 3.2 Error

```jsonc
{
  "isError": true,
  "content": [{ "type": "text", "text": "{\"error\":{\"code\":\"INVALID_INPUT\",\"message\":\"'category' must be one of: inputs, navigation, data-display, feedback, layout, surfaces.\",\"field\":\"category\",\"rule\":\"enum\"}}" }]
}
```

Error results carry no `structuredContent` (it would not match `outputSchema`). The text is the compact JSON of:

| Field | Type | Present |
|---|---|---|
| `error.code` | `INVALID_INPUT`, `NOT_FOUND`, `NO_MATCH`, `INTERNAL` | always |
| `error.message` | string, one or two sentences, written for a model to act on | always |
| `error.field` | string, dot path of the input field (`(root)` when the arguments are not an object) | `INVALID_INPUT`, `NOT_FOUND` |
| `error.rule` | string, see the table below | `INVALID_INPUT` |
| `error.suggestions` | string[], 0 to 10 items | `NOT_FOUND`, `NO_MATCH` |

`INVALID_INPUT` is built from the first Zod issue:

| Zod issue | `rule` | `message` |
|---|---|---|
| missing required field | `required` | `'<field>' is required.` |
| wrong type | `type` | `'<field>' must be a string.`, `'<field>' must be a number.` or `'<field>' must be an object.` |
| not an integer | `integer` | `'<field>' must be an integer.` |
| string too short | `min_length` | `'<field>' must be at least <n> characters.` |
| string too long | `max_length` | `'<field>' must be at most <n> characters.` |
| number too small | `min` | `'<field>' must be at least <n>.` |
| number too large | `max` | `'<field>' must be at most <n>.` |
| enum mismatch | `enum` | `'<field>' must be one of: <values joined by ", ">.` |
| unknown key | `unknown_field` | `Unknown field '<key>'. Allowed fields: <fields joined by ", ">.` (`field` is the unknown key) |
| byte limit (validate_code) | `max_bytes` | `'code' must be at most 20480 bytes (UTF-8); got <n>.` |
| anything else | `invalid` | `'<field>' is invalid: <Zod message>.` |

`INTERNAL` message: `Internal error in <tool name>. The server is still running; try again or report this.` Details go to stderr only.

## 4. `list_components`

**Description:** "List the Material UI components this design system documents, each with its category and a one-line summary. Filter by category (inputs, navigation, data-display, feedback, layout, surfaces), by a text query, or both. Call get_component for props and examples."

Input:

| Field | Type | Rules | Description |
|---|---|---|---|
| `category` | Category | optional | "Only components in this category." |
| `query` | string | optional, 1 to 100 chars | "Words to match against component names, summaries and keywords, for example 'date' or 'button'." |

Output:

```ts
{
  total: number;                                   // components.length
  components: { name: string; category: Category; summary: string }[];  // sorted by name
}
```

Filtering: `07` §5. No match is a success with `total: 0` and an empty array, not an error.

## 5. `get_component`

**Description:** "Get the full API of one Material UI component: import line, props with types, defaults and allowed values, slots, accessibility notes and short examples. The name is case-insensitive. Unknown names return close matches."

Input:

| Field | Type | Rules | Description |
|---|---|---|---|
| `name` | string | required, 1 to 100 chars | "Component name, for example 'Button' or 'TextField'." |

Name matching, in order: trim; strip a leading `@mui/material/`; strip a leading `<` and a trailing `/>` or `>`; trim again; compare case-insensitively to curated component names.

Output:

```ts
{
  name: string;
  import: string;
  category: Category;
  summary: string;
  docsUrl: string | null;
  inheritsFrom: string | null;
  props: Prop[];                          // 05 §1.2, every field, sorted by name
  variants: Record<string, string[]>;     // every prop that has `values`: name -> values; keys sorted
  domAttributeSets: string[];             // also accepts these React DOM attribute groups
  slots: { name: string; description: string }[];
  a11yNotes: string[];
  examples: { title: string; code: string }[];
  muiVersion: string;
}
```

Errors:

- Not a curated component and not in `exports`: `NOT_FOUND`, `field: "name"`, `suggestions` from `07` §3 over curated names. Message: `No component named '<input>'. Did you mean: <s1>, <s2>?`, or when there are no suggestions `No component named '<input>'. Use list_components to see available components.`
- In `exports` but not curated (for example `ButtonBase`): `NOT_FOUND`, message `'<Name>' is exported by @mui/material but is not documented by this server.` followed by the same "Did you mean" or list_components sentence.
- `<input>` is the name after the matching steps above, so `<Buton />` gives `Buton`. The `exports` check is case-insensitive like the curated match, and `<Name>` is written in the export's spelling: `buttonbase` gives `'ButtonBase' is exported by @mui/material ...`.

## 6. `get_tokens`

**Description:** "Get tokens from the default Material UI theme for light or dark mode: palette colors, spacing steps, typography, breakpoints, shape and shadows, each with what it is for. In sx, use token paths instead of literals, for example color: 'primary.main' or p: 2."

Input:

| Field | Type | Rules | Description |
|---|---|---|---|
| `group` | TokenGroup | optional | "One token group. Omit for all groups." |
| `mode` | Mode | optional, default `light` | "Theme mode." |

Output:

```ts
{
  group: TokenGroup | "all";
  mode: Mode;
  muiVersion: string;
  tokens: { group: TokenGroup; path: string; value: string | number; usage: string }[];
}
```

Tokens are in snapshot order; with no `group`, groups follow `TokenGroup` order. Only `palette` differs between modes.

## 7. `recommend_pattern`

**Description:** "Recommend screen patterns for a described need, such as 'trade entry form' or 'sign in screen'. Returns ranked patterns with the components to use, layout and accessibility notes, and example code to adapt. Patterns cover financial screens: login, account overview, trade entry, transaction history and dashboard."

Input:

| Field | Type | Rules | Description |
|---|---|---|---|
| `need` | string | required, 3 to 500 chars | "What the screen or section should do, in plain words." |
| `limit` | integer | optional, 1 to 5, default 3 | "Maximum number of patterns to return." |

Output:

```ts
{
  need: string;               // the trimmed input
  patterns: {
    id: string; name: string; summary: string;
    status: "draft" | "approved";
    score: number;            // 07 §4.3
    matchReason: string;      // 07 §4.4
    components: string[]; layoutNotes: string[]; a11yNotes: string[];
    exampleCode: string;
  }[];                        // 1 to limit items, ranked (07 §4.5)
}
```

Errors: no pattern scores above 0: `NO_MATCH`, `suggestions` = every pattern id, sorted. Message: `No pattern matches '<need>'. Available patterns: <ids joined by ", ">.` With no patterns loaded: `No patterns are available.` and empty suggestions.

## 8. `validate_code`

**Description:** "Check a React TSX snippet that uses Material UI. Reports unknown components and props, prop values outside the allowed set, hard-coded colors and pixel spacing that should be theme tokens, and missing accessible names, each with line, column and a suggested fix. valid is false when any issue has severity error. Run it on your code before you finish."

Input:

| Field | Type | Rules | Description |
|---|---|---|---|
| `code` | string | required; not only whitespace; at most 20480 bytes as UTF-8 | "TSX source: a whole file or a JSX fragment with one root element." |

Output:

```ts
{
  valid: boolean;             // errorCount === 0
  errorCount: number;
  warningCount: number;
  issues: {
    rule: Rule;
    severity: "error" | "warning";
    line: number;             // 1-based
    column: number;           // 1-based, UTF-16 code units
    message: string;
    fix?: string;
  }[];                        // sorted by line, column, rule
  muiVersion: string;
}
```

Rules and severities:

| `rule` | Severity | Summary (detail in `06`) |
|---|---|---|
| `parse-error` | error | The snippet does not parse. Returned as the only issue; never thrown |
| `unknown-component` | error | A name imported from `@mui/material` that it does not export |
| `unknown-prop` | error | A prop the component does not accept |
| `invalid-variant` | error | A string literal outside a prop's allowed values (any prop with `values`, not only `variant`) |
| `hardcoded-color` | warning | Hex, `rgb()`, `rgba()`, `hsl()` or `hsla()` literal in `sx`, `style` or a color prop |
| `hardcoded-spacing` | warning | Pixel value for margin, padding or gap where a spacing token exists |
| `a11y-missing-label` | error | A form input with no accessible label |
| `a11y-icon-button-label` | error | An `IconButton` with no accessible name |
