# 05 Data model

All data files are JSON, UTF-8, 2-space indented, with a trailing newline. Hand-written test fixtures (§7) may keep each Prop, Token, Slot and Example object on one line, so they stay small and readable. Key order in every object follows the field order in the tables below, so regenerated files diff cleanly.

The Zod schemas in `src/data/schemas.ts` are the single definition. `scripts/generate-schemas.ts` writes `schemas/*.schema.json` from them with `z.toJSONSchema()`; a test fails if the checked-in files differ from fresh output (AC-DATA-1). Files that reference the schema use `"$schema": "../schemas/<name>.schema.json"` as their first key (patterns: `"../../schemas/pattern.schema.json"`); the loader ignores `$schema`.

Shared enums:

- `Category`: `inputs`, `navigation`, `data-display`, `feedback`, `layout`, `surfaces`.
- `TokenGroup`: `palette`, `spacing`, `typography`, `breakpoints`, `shape`, `shadows`. This is also the fixed output order.
- `Mode`: `light`, `dark`.

## 1. `data/components.json`

Produced by the generator (`08`). Never edited by hand; edit `curation/components.json` or the generator and regenerate.

```jsonc
{
  "$schema": "../schemas/components.schema.json",
  "meta": { "muiVersion": "9.6.0", "generatorVersion": 1, "componentCount": 62 },
  "exports": ["Accordion", "AccordionActions", "..."],
  "domAttributeSets": { "AriaAttributes": ["aria-activedescendant", "..."], "HTMLAttributes": ["..."] },
  "components": [ /* Component, sorted by name */ ]
}
```

| Field | Type | Rules |
|---|---|---|
| `meta.muiVersion` | string | Semver; equals the installed `@mui/material` version |
| `meta.generatorVersion` | integer | Bumped when the generator's output format changes |
| `meta.componentCount` | integer | Equals `components.length` |
| `exports` | string[] | Every export name of `@mui/material` (values and types), sorted by code point, unique |
| `domAttributeSets` | record of string[] | Keys sorted; each value sorted and unique. Names of React DOM attributes grouped by the `@types/react` interface that declares them (`08` §4.3) |
| `components` | Component[] | Sorted by `name`, unique, at least 1 |

### 1.1 Component

| Field | Type | Rules |
|---|---|---|
| `name` | string | `^[A-Z][A-Za-z0-9]*$`; in `exports` |
| `import` | string | Exactly `import <name> from '@mui/material/<name>';` |
| `category` | Category | From curation |
| `summary` | string | 20 to 200 chars, one sentence ending with `.` (curation) |
| `keywords` | string[] | 0 to 15 items; each matches `^[a-z0-9][a-z0-9 -]{0,29}$`; unique (curation) |
| `docsUrl` | string or null | `https://mui.com/...`; first "Demos" link in the component's JSDoc |
| `inheritsFrom` | string or null | Name from the JSDoc "inherits [X API]" line; must be in `exports` |
| `props` | Prop[] | Sorted by `name`, unique, at least 1 |
| `domAttributeSets` | string[] | Sorted keys into the top-level `domAttributeSets` |
| `slots` | Slot[] | Sorted by `name`; empty array when the component has no `slots` prop |
| `a11yNotes` | string[] | 1 to 8 items, each 10 to 300 chars (curation) |
| `examples` | Example[] | 1 to 3 items (curation) |

### 1.2 Prop

| Field | Type | Rules |
|---|---|---|
| `name` | string | Non-empty |
| `type` | string | 1 to 300 chars, one line (`08` §4.4) |
| `required` | boolean | |
| `default` | string | Optional. Text of the `@default` JSDoc tag, as written |
| `description` | string | 0 to 500 chars, one line |
| `values` | string[] | Optional. Present only when the prop's type is a closed union of string literals; sorted, unique, at least 1 |
| `deprecated` | `true` | Optional. Present only when the prop has a `@deprecated` tag |
| `deprecationNote` | string | Optional. Only with `deprecated` |

### 1.3 Slot and Example

| Type | Field | Rules |
|---|---|---|
| Slot | `name` | Non-empty |
| Slot | `description` | 0 to 300 chars |
| Example | `title` | 3 to 80 chars |
| Example | `code` | 1 to 4000 chars of TSX (`08` §6, item 4) |

## 2. `data/tokens.json`

Produced by the generator from `createTheme()` (light) and `createTheme({ palette: { mode: 'dark' } })` (dark).

```jsonc
{
  "$schema": "../schemas/tokens.schema.json",
  "meta": { "muiVersion": "9.6.0", "generatorVersion": 1 },
  "modes": {
    "light": { "palette": [Token], "spacing": [Token], "typography": [Token], "breakpoints": [Token], "shape": [Token], "shadows": [Token] },
    "dark":  { "palette": [Token], "spacing": [Token], "typography": [Token], "breakpoints": [Token], "shape": [Token], "shadows": [Token] }
  }
}
```

| Field | Type | Rules |
|---|---|---|
| `path` | string | Unique within its group and mode. Formats per group in `08` §5 |
| `value` | string or number | As found in the theme |
| `usage` | string | 10 to 200 chars; from `curation/token-usage.json` |

Both modes have all six groups, each non-empty, in `TokenGroup` order.

## 3. `data/patterns/<id>.json`

Hand-written by agents (`09`), one file per pattern. File name is `<id>.json`.

| Field | Type | Rules |
|---|---|---|
| `id` | string | `^[a-z][a-z0-9-]{1,39}$`; equals the file name without `.json` |
| `name` | string | 3 to 60 chars |
| `summary` | string | 20 to 240 chars |
| `status` | `"draft"` or `"approved"` | New patterns are `draft` |
| `triggers` | string[] | 5 to 20, unique. Each 2 to 60 chars and already normalized: `normalize(t) === t` (`07` §2) |
| `keywords` | string[] | 3 to 20, unique, each `^[a-z0-9]{2,30}$` |
| `components` | string[] | 1 to 30, unique, each a component `name` in `components.json` |
| `layoutNotes` | string[] | 3 to 10, each 10 to 300 chars |
| `a11yNotes` | string[] | 3 to 10, each 10 to 300 chars |
| `exampleCode` | string | 1 to 12000 chars of TSX (`09` §3) |
| `reviewedBy` | string | Required when `status` is `approved`, absent otherwise |
| `reviewedAt` | string | `YYYY-MM-DD`; same rule as `reviewedBy` |

## 4. `curation/components.json`

Input to the generator, hand-written by agents. Not loaded by the server.

```jsonc
{
  "$schema": "../schemas/curation.schema.json",
  "components": {
    "Button": {
      "category": "inputs",
      "summary": "Triggers an action or navigation with a text label and optional icon.",
      "keywords": ["action", "submit", "cta"],
      "a11yNotes": ["..."],
      "examples": [{ "title": "Primary action", "code": "..." }]
    }
  }
}
```

Keys of `components` are the curated component list (`08` §2). Field rules are the same as in §1.1. `curation.schema.json` is generated like the others.

## 5. `curation/token-usage.json`

```jsonc
{
  "$schema": "../schemas/token-usage.schema.json",
  "rules": [
    { "match": "palette.primary.main", "usage": "Primary actions, links and focused inputs." },
    { "match": "palette.primary.*", "usage": "Variants of the primary color: hover and pressed states, text on primary." },
    { "match": "shadows.*", "usage": "Elevation; prefer the Paper or Card elevation prop over setting boxShadow." }
  ]
}
```

`match` is a path pattern where `*` matches one or more characters within the path, including dots. Rules are tried in order; the first match wins. Every token MUST match a rule, or the generator fails (`08` §5).

## 6. Loading and integrity

`loadData(dir)`:

1. Reads `components.json` and `tokens.json` (both required) and every `patterns/*.json` in file-name order (the folder is optional; missing means zero patterns).
2. Parses each with its Zod schema. Errors name the file and the JSON path of the first issue.
3. Runs the integrity checks below. Each failure is an error naming the file and item.
4. Builds indexes (`04` §5.4) and returns a frozen `DataSet`.

| # | Check |
|---|---|
| I-1 | Every component `name` and non-null `inheritsFrom` is in `exports` |
| I-2 | Every key in a component's `domAttributeSets` exists at the top level |
| I-3 | Every name in a pattern's `components` is a component in `components.json` |
| I-4 | Pattern `id` equals its file name; ids are unique |
| I-5 | No trigger string appears in more than one pattern |
| I-6 | `tokens.json` light and dark have the same paths in every group except `palette` (values may differ). A `palette` path may be in one mode only, because MUI's own themes differ: 9.6.0 has `palette.text.icon` in dark and not in light |
| I-7 | `meta.muiVersion` is the same in `components.json` and `tokens.json` |
| I-8 | `meta.componentCount` equals the number of components |

Example code validity is not checked at load time; tests cover it (AC-DATA-4, AC-DATA-5, AC-VC-5).

## 7. Test fixtures

Hand-written in Track A so Tracks C, D and E can be built before the real snapshot exists. They MUST pass the same schemas and integrity checks as `data/`.

### 7.1 `tests/fixtures/data/components.json`

- `meta.muiVersion` `"9.6.0"`.
- Components (13): `Box`, `Button`, `Card`, `Checkbox`, `FormControlLabel`, `IconButton`, `InputLabel`, `MenuItem`, `Select`, `Stack`, `TextField`, `Tooltip`, `Typography`. Categories as MUI documents them (Box and Stack `layout`, Card `surfaces`, Tooltip and Typography `data-display`, MenuItem `navigation`, the rest `inputs`).
- Props are a subset written to match MUI 9.6.0's types. At minimum:

| Component | Props (values in brackets where the prop has `values`) |
|---|---|
| Box | `children`, `component`, `sx` |
| Button | `children`, `color` [error, info, inherit, primary, secondary, success, warning], `disabled`, `endIcon`, `fullWidth`, `href`, `size` [large, medium, small], `startIcon`, `sx`, `variant` [contained, outlined, text] |
| Card | `children`, `raised`, `sx` |
| Checkbox | `checked`, `color` [default, error, info, primary, secondary, success, warning], `defaultChecked`, `disabled`, `onChange`, `slotProps`, `sx` |
| FormControlLabel | `control` (required), `disabled`, `label`, `labelPlacement` [bottom, end, start, top], `sx` |
| IconButton | `children`, `color` [default, error, info, inherit, primary, secondary, success, warning], `disabled`, `edge` [end, start], `size` [large, medium, small], `sx` |
| InputLabel | `children`, `shrink`, `sx` |
| MenuItem | `children`, `disabled`, `selected`, `sx`, `value` |
| Select | `children`, `label`, `labelId`, `multiple`, `onChange`, `sx`, `value`, `variant` [filled, outlined, standard] |
| Stack | `children`, `direction`, `divider`, `spacing`, `sx` |
| TextField | `autoComplete`, `defaultValue`, `error`, `fullWidth`, `helperText`, `label`, `multiline`, `onChange`, `placeholder`, `required`, `size` [medium, small], `slotProps`, `sx`, `type`, `value`, `variant` [filled, outlined, standard] |
| Tooltip | `children` (required), `placement`, `title` (required) |
| Typography | `align`, `children`, `color`, `component`, `gutterBottom`, `noWrap`, `sx`, `variant` [body1, body2, button, caption, h1, h2, h3, h4, h5, h6, inherit, overline, subtitle1, subtitle2] |

- `exports`: the 13 names plus `ButtonBase`, `ButtonProps`, `CssBaseline`, `Paper`, `ThemeProvider`, `TextFieldProps`, `createTheme`, `styled`, `useTheme`.
- `domAttributeSets`, each a small but real subset: `Attributes` [key], `RefAttributes` [ref], `AriaAttributes` [aria-describedby, aria-label, aria-labelledby, aria-live], `DOMAttributes` [children, onBlur, onChange, onClick, onFocus, onKeyDown], `HTMLAttributes` [className, hidden, id, lang, role, style, tabIndex, title], `ButtonHTMLAttributes` [disabled, form, name, type, value], `LabelHTMLAttributes` [form, htmlFor]. Every component lists `Attributes`, `RefAttributes`, `AriaAttributes`, `DOMAttributes`, `HTMLAttributes`; Button and IconButton add `ButtonHTMLAttributes`; InputLabel adds `LabelHTMLAttributes`.

### 7.2 `tests/fixtures/data/tokens.json`

Both modes, values copied from MUI 9.6.0's default theme:

- `palette`: `palette.primary.main`, `.light`, `.dark`, `.contrastText`; `palette.secondary.main`; `palette.error.main`; `palette.success.main`; `palette.text.primary`, `palette.text.secondary`; `palette.background.default`, `palette.background.paper`; `palette.grey.300`, `palette.grey.400`; `palette.divider`; `palette.common.black`, `palette.common.white`.
- `spacing`: `spacing(0.5)`, `spacing(1)`, `spacing(2)`, `spacing(3)`, `spacing(4)`.
- `typography`: `typography.fontFamily`, `typography.h4.fontSize`, `typography.body1.fontSize`.
- `breakpoints`: `breakpoints.values.xs` through `.xl`.
- `shape`: `shape.borderRadius`.
- `shadows`: `shadows.0`, `shadows.1`, `shadows.2`.

### 7.3 `tests/fixtures/data/patterns/`

Three `draft` patterns that use only fixture components: `fixture-sign-in` (TextField, Button, FormControlLabel, Checkbox, Stack, Card), `fixture-order-form` (Select, MenuItem, InputLabel, TextField, Button, Stack), `fixture-data-table` (Card, Typography, Stack, IconButton, Tooltip). Each has 5 or more triggers, and its `exampleCode` passes `validate_code` against the fixtures with zero issues. Triggers are chosen so each fixture pattern wins on its own triggers (AC-RP-1) and the score table in `07` §4.6 holds.

### 7.4 `tests/fixtures/code/`

`known-good.tsx`, `known-bad.tsx` and `parse-error.tsx`, with exact contents and expected results in `06` §12. Each `.tsx` file has a sibling `.expected.json` holding the expected `validate_code` output.
