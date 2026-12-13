# 06 Validation rules

How `validate_code` turns a TSX snippet into issues. The engine is `validate(code, data)` in `src/validate/index.ts`: pure, synchronous, never throws for any string input (AC-VC-7).

## 1. Terms

- **Element**: a `JSXElement` node. Its **name** is the opening element's name.
- **Literal string**: a `StringLiteral`, or a `TemplateLiteral` with no expressions, either directly as an attribute value (`variant="text"`) or inside a `JSXExpressionContainer` (`variant={'text'}`).
- **Position** of a node: Babel's `loc.start`, with `line` as given (1-based) and `column + 1` (Babel columns are 0-based).
- **Snapshot data**: the loaded `DataSet` (fixtures in tests, `data/` in production).

## 2. Pipeline

1. **Parse** (§3). On failure return a single `parse-error` issue.
2. **Bindings** (§4): which local names refer to which MUI components.
3. **Walk** the AST once with a generic walker over `VISITOR_KEYS` from `@babel/types`, keeping an ancestor stack. Rules register visitors for the node types they need. No `@babel/traverse`.
4. **Collect** issues from all rules, drop exact duplicates (same `rule`, `line`, `column`), sort by `line`, then `column`, then `rule` (code-point order).
5. **Count**: `errorCount`, `warningCount`, `valid = errorCount === 0`.

If any rule throws, the tool returns `INTERNAL` (`01` §3.2); tests guarantee this does not happen (AC-VC-7).

## 3. Parse

`parse(code, { sourceType: "module", plugins: ["jsx", "typescript"], errorRecovery: false })` from `@babel/parser`.

On a thrown error with a `loc`, return:

```json
{ "rule": "parse-error", "severity": "error", "line": <loc.line>, "column": <loc.column + 1>, "message": "<error message without the trailing \" (line:column)\">" }
```

Without a `loc`, use line 1, column 1. No `fix`.

A bare JSX expression (`<Button>Go</Button>`) parses as an expression statement and is valid input. Two sibling root elements without a wrapper are a parse error.

## 4. Bindings

Built from the whole file before the walk.

| Source | Result |
|---|---|
| `import { A, B as C } from '@mui/material'` | `A -> A`, `C -> B` (local name to MUI export name) |
| `import X from '@mui/material/Name'` where `Name` matches `^[A-Z][A-Za-z0-9]*$` | `X -> Name` |
| `import * as M from '@mui/material'` | `M` is a MUI namespace; `<M.Name>` resolves to `Name` |
| `import ... from '@mui/material/<lowercase path>'` (for example `/styles`) | ignored, not bindings |
| `import type ...`, and specifiers marked `type` | ignored entirely |
| Any other import | its local names are **non-MUI** |
| Any `VariableDeclarator` (including destructuring), `FunctionDeclaration`, `ClassDeclaration`, `TSTypeAliasDeclaration`, `TSInterfaceDeclaration`, `TSEnumDeclaration` anywhere in the file | declared names are **non-MUI** |

**Resolving an element name** to a MUI component:

1. `JSXIdentifier` bound as MUI: the export name.
2. `JSXIdentifier` that is non-MUI: not MUI.
3. `JSXIdentifier` that is unbound, starts with an uppercase letter, and equals a curated component name: that component (implicit import, so fragments like `<Button variant="big" />` can be checked).
4. `JSXMemberExpression` whose object is a MUI namespace: the property name.
5. Lowercase `JSXIdentifier`: an intrinsic element (`input`, `label`, ...). Only the a11y rules look at these.
6. Anything else: not MUI.

A resolved name that is curated has props data. A resolved name that is in `exports` but not curated has no props data: `unknown-prop` and `invalid-variant` skip it, the other rules still apply.

## 5. `unknown-component` (error)

For each MUI import specifier (named from `@mui/material`, default from `@mui/material/Name`), if the export name is not in `exports`:

- Position: the specifier (for a named import, the imported identifier; for a default import, the import declaration's source string).
- Message: `'<Name>' is not exported by @mui/material.`
- Fix: from `07` §3 over curated names first, then `exports`: `Did you mean '<best>'?`. No fix when there is no suggestion.

Implicitly resolved names (§4 rule 3) never produce this issue.

## 6. `unknown-prop` (error)

For each element resolved to a curated component `C`, for each `JSXAttribute` (not `JSXSpreadAttribute`):

1. Skip the whole element if it has a `component` attribute (polymorphic: the target decides the props).
2. Allowed when the name: is in `allowedAttributes[C]` (props plus DOM attribute sets, `04` §5.4); or is one of `key`, `ref`, `children`; or starts with `data-` or `aria-`; or is a `JSXNamespacedName`.
3. Otherwise report:
   - Position: the attribute name.
   - Message: `<C> does not accept prop '<name>'.`
   - Fix: `07` §3 over `C`'s prop names: `Did you mean '<best>'?`. No suggestion: `See get_component('<C>') for the props it accepts.`

Spread attributes do not suppress checks on explicit attributes.

## 7. `invalid-variant` (error)

For each element resolved to a curated component `C`, for each attribute whose name is a prop `P` of `C` with `values`, and whose value is a literal string `v` with `v` not in `P.values`:

- Position: the value node (the opening quote, or the literal inside `{}`).
- Message: `'<v>' is not a valid value for <C> prop '<P>'. Allowed: <values joined by ", ">.`
- Fix: `07` §3 over `P.values`: `Use '<best>'.` No suggestion: `Use one of: <values joined by ", ">.`

Non-literal values (`variant={kind}`) are not checked. This rule runs even when the element has a `component` attribute.

## 8. `hardcoded-color` (warning)

### 8.1 Where to look

1. The value of any `sx` or `style` attribute, on any element, when it is an `ObjectExpression`, an `ArrayExpression` of objects, or an arrow function whose body is (or returns) an `ObjectExpression`. Recurse into nested objects and arrays (selectors such as `'&:hover'`, breakpoint objects such as `{ xs: ..., md: ... }`) and into both branches of `ConditionalExpression` and `LogicalExpression`.
2. Attributes named `color`, `bgcolor`, `backgroundColor`, `borderColor` on elements resolved to MUI (curated or not), when the value is a literal string.

### 8.2 What counts

A literal string (any property, any depth inside the places above) whose text contains a match for:

```
#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b
\b(?:rgb|rgba|hsl|hsla)\(\s*[^)]*\)
```

One issue per literal string, no matter how many matches it has. Template literals with expressions, numbers, identifiers and member expressions (`theme.palette.primary.main`) are never reported.

### 8.3 Issue

- Position: the literal string node.
- Message: `Hard-coded color '<first match>'. Use a theme palette token.`
- Fix (from `src/validate/color.ts`): parse the first match to RGB (hex of any length, ignoring alpha; `rgb`/`rgba` with numbers or percentages; `hsl`/`hsla` converted to RGB). If it does not parse, no fix. Otherwise, among light-mode palette tokens whose value is an opaque color (no alpha below 1), find the one with the smallest squared Euclidean RGB distance (ties: earlier in snapshot order). Write the token path without the `palette.` prefix:
  - Distance 0: `Use the theme token '<path>' (for example sx={{ color: '<path>' }}).`
  - Otherwise: `Nearest theme token: '<path>' (<token value>).`

## 9. `hardcoded-spacing` (warning)

### 9.1 Spacing keys

`m`, `mt`, `mr`, `mb`, `ml`, `mx`, `my`, `p`, `pt`, `pr`, `pb`, `pl`, `px`, `py`, `margin`, `marginTop`, `marginRight`, `marginBottom`, `marginLeft`, `marginX`, `marginY`, `marginInline`, `marginInlineStart`, `marginInlineEnd`, `marginBlock`, `marginBlockStart`, `marginBlockEnd`, `padding`, `paddingTop`, `paddingRight`, `paddingBottom`, `paddingLeft`, `paddingX`, `paddingY`, `paddingInline`, `paddingInlineStart`, `paddingInlineEnd`, `paddingBlock`, `paddingBlockStart`, `paddingBlockEnd`, `gap`, `rowGap`, `columnGap`.

### 9.2 What counts

Inside the same `sx` and `style` values as §8.1 item 1, for a property whose key (identifier or string) is a spacing key, look at its value, and if that value is an object (responsive values), at each of its property values:

| Where | Reported value | Not reported |
|---|---|---|
| `sx` | literal string containing `\b\d+(?:\.\d+)?px\b` with a non-zero number | numbers (`p: 2` is a theme multiplier), `'0px'`, strings without `px` (`'auto'`, `'50%'`, `'1rem'`) |
| `style` | the same literal strings, and numeric literals other than `0` (React treats them as pixels) | `0`, strings without `px` |

Also: attributes named like a spacing key or `spacing` on elements resolved to MUI, when the value is a literal string with a non-zero `px` value (`<Stack spacing="16px">`).

One issue per literal.

### 9.3 Issue

- Position: the literal node.
- Message: `Hard-coded spacing '<literal text>'. Use theme spacing.`
- Fix (from `src/validate/spacing.ts`): take every px number in the literal (numeric literals count as px), divide by 8, round to the nearest 0.5 with halves rounded up (`Math.round(x * 2) / 2`: 10px gives 1.5, 6px gives 1). With one value `n`: `Use theme spacing <n> (for example sx={{ p: <n> }}), which is <n*8>px.` With several: `Use theme.spacing(<n1>, <n2>, ...).` If any value was not a multiple of 4, prefix `Nearest theme spacing: ` and drop the "which is" clause.

## 10. `a11y-missing-label` (error)

### 10.1 Elements checked

- Resolved MUI: `TextField`, `Select`, `NativeSelect`, `Checkbox`, `Radio`, `Switch`, `Slider`, `Input`, `OutlinedInput`, `FilledInput`, `InputBase`. (`Autocomplete` is labeled through the `TextField` in its `renderInput`, which this rule checks on its own.)
- Intrinsic: `input` (unless its `type` attribute is the literal `hidden`, `submit`, `button`, `reset` or `image`), `select`, `textarea`.

### 10.2 Labeled when any of these holds

1. The element has a spread attribute (cannot know; skip).
2. It has `aria-label` or `aria-labelledby` with a non-empty literal string or any non-literal value.
3. `TextField` only: it has `label` with a non-empty literal string or any non-literal value.
4. MUI only: an `inputProps`, `InputProps` or `slotProps` attribute whose value is an object literal containing, at any depth up to 3, a key `aria-label` or `aria-labelledby`.
5. `Select` only: it has a `labelId` attribute.
6. `Checkbox`, `Radio`, `Switch`: the element is the value of the `control` attribute of a `FormControlLabel` that has a `label` attribute (non-empty literal or non-literal).
7. It has an `id` attribute with a literal string value `x`, and the file contains a `label` element, `InputLabel` or `FormLabel` with `htmlFor="x"` (literal).
8. Intrinsic only: it has a `label` element among its JSX ancestors.

### 10.3 Issue

- Position: the opening element (the `<`).
- Message: `<Name> has no accessible label.`
- Fix by element: `TextField`: `Add a label prop, for example label="Email".` `Select`: `Add an InputLabel with an id and pass it as labelId.` `Checkbox`/`Radio`/`Switch`: `Wrap it in FormControlLabel with a label, or add aria-label.` Others: `Add aria-label, or an InputLabel with htmlFor matching this input's id.`

## 11. `a11y-icon-button-label` (error)

Checked on elements resolved to `IconButton`. Named when any of these holds:

1. It has a spread attribute (skip).
2. `aria-label` or `aria-labelledby` with a non-empty literal string or any non-literal value.
3. `title` with a non-empty literal string or any non-literal value.
4. It is the only child element of a MUI `Tooltip` (ignoring whitespace-only `JSXText`) and that `Tooltip` has a `title` attribute with a non-empty literal string or any non-literal value.
5. It has a child `JSXText` with non-whitespace text, or a `JSXExpressionContainer` child holding a non-empty literal string.

Issue: position of the opening element; message `IconButton has no accessible name.`; fix `Add aria-label describing the action, for example aria-label="Delete transaction", or wrap it in a Tooltip with a title.`

## 12. Fixtures

Exact file contents. Line endings are `\n`, the file ends with one newline, indentation is spaces.

### 12.1 `tests/fixtures/code/known-bad.tsx`

```tsx
import { Button, TextField, IconButton, Box, Buton } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

export function KnownBad() {
  return (
    <Box sx={{ color: '#1976d2', padding: '16px' }}>
      <Button variant="big" colour="primary">Buy</Button>
      <TextField />
      <IconButton>
        <DeleteIcon />
      </IconButton>
    </Box>
  );
}
```

Expected issues, in this order (`known-bad.expected.json` also holds `message` and `fix` as produced against the fixture data; the reviewer checks them against §5 to §11):

| rule | severity | line | column |
|---|---|---|---|
| `unknown-component` | error | 1 | 46 |
| `hardcoded-color` | warning | 6 | 23 |
| `hardcoded-spacing` | warning | 6 | 43 |
| `invalid-variant` | error | 7 | 23 |
| `unknown-prop` | error | 7 | 29 |
| `a11y-missing-label` | error | 8 | 7 |
| `a11y-icon-button-label` | error | 9 | 7 |

`valid: false`, `errorCount: 5`, `warningCount: 2`. The `unknown-component` fix is `Did you mean 'Button'?`, the `unknown-prop` fix is `Did you mean 'color'?`, the `hardcoded-spacing` fix is `Use theme spacing 2 (for example sx={{ p: 2 }}), which is 16px.`

### 12.2 `tests/fixtures/code/known-good.tsx`

```tsx
import { Button, Checkbox, FormControlLabel, IconButton, Stack, TextField, Tooltip } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';

export function KnownGood() {
  return (
    <Stack spacing={2} sx={{ p: 2, color: 'text.primary', bgcolor: 'background.paper' }}>
      <TextField label="Email" type="email" required />
      <FormControlLabel control={<Checkbox />} label="Remember me" />
      <Tooltip title="Delete">
        <IconButton>
          <DeleteIcon />
        </IconButton>
      </Tooltip>
      <Button variant="contained" color="primary">Sign in</Button>
    </Stack>
  );
}
```

Expected: `valid: true`, no issues.

### 12.3 `tests/fixtures/code/parse-error.tsx`

```tsx
<Button variant="contained">Buy</Buton>
```

Expected: exactly one issue, `rule: "parse-error"`, `severity: "error"`, `line: 1`, `column` at least 1. `valid: false`.

## 13. Minimum rule case tables (AC-VC-4)

Each rule has a table-driven unit test against fixture data with at least these cases. "Reported" means exactly one issue of that rule.

| Rule | Reported | Not reported |
|---|---|---|
| unknown-component | `import { Buton } from '@mui/material'`; `import Buton from '@mui/material/Buton'` | `import { Button as B } from '@mui/material'`; `import { styled } from '@mui/material'`; `import type { Foo } from '@mui/material'`; `import { useTheme } from '@mui/material/styles'`; unimported `<Buton />` |
| unknown-prop | `<Button colour="x">`; `<Button variantt="text">`; aliased `<B colour="x">`; `<M.Button colour="x">` | `aria-label`, `data-testid`, `onClick`, `className`, `key`, `ref`, `sx`; any prop when `component={Link}`; uncurated MUI export; local component named `Button` declared in the file |
| invalid-variant | `variant="big"`; `variant={'big'}`; `` variant={`big`} ``; `size="huge"` | `variant={v}`; `variant="text"`; prop without `values` (`label="x"`) |
| hardcoded-color | `sx={{ color: '#fff' }}`; `sx={{ '&:hover': { bgcolor: 'rgb(0, 0, 0)' } }}`; `style={{ border: '1px solid #ccc' }}`; `<Typography color="#333">`; `sx={(t) => ({ color: '#fff' })}` | `sx={{ color: 'primary.main' }}`; `sx={{ color: theme.palette.primary.main }}`; `className="#fff"`; `` sx={{ color: `${c}` }} `` |
| hardcoded-spacing | `sx={{ p: '16px' }}`; `sx={{ margin: '8px 16px' }}`; `style={{ padding: 16 }}`; `sx={{ p: { xs: '8px' } }}`; `<Stack spacing="16px">` | `sx={{ p: 2 }}`; `sx={{ width: '16px' }}`; `style={{ padding: 0 }}`; `sx={{ p: '0px' }}`; `sx={{ m: 'auto' }}` |
| a11y-missing-label | `<TextField />`; `<TextField label="" />`; `<Select value={v} />`; `<Checkbox />`; `<input type="text" />` | `<TextField label="Email" />`; `<TextField label={t('email')} />`; `<TextField slotProps={{ htmlInput: { 'aria-label': 'Email' } }} />`; `<FormControlLabel control={<Checkbox />} label="Agree" />`; `<input id="q" />` with `<label htmlFor="q">`; `<label>Name <input /></label>`; `<input type="hidden" />`; `<TextField {...props} />` |
| a11y-icon-button-label | `<IconButton><DeleteIcon /></IconButton>`; `<Tooltip title=""><IconButton /></Tooltip>` | `aria-label="Delete"`; `<Tooltip title="Delete"><IconButton /></Tooltip>`; `title="Delete"`; `<IconButton {...p} />` |
