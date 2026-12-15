# 08 Snapshot generator

`scripts/generate-snapshot.ts`, run with `npm run snapshot` (via `tsx`). It reads the installed, pinned `@mui/material` and the curation files, and writes `data/components.json` and `data/tokens.json`. It never touches the network.

## 1. Command line

| Invocation | Behavior | Exit code |
|---|---|---|
| `npm run snapshot` | Generate, validate, write both files | 0 ok, 1 error |
| `npm run snapshot:check` | Generate in memory, compare byte for byte with the files on disk | 0 same, 1 error, 2 different (prints which file) |
| `tsx scripts/generate-snapshot.ts --out <dir> [--curation <dir>]` | Write to another folder, read curation from another folder (tests) | as above |

Before writing (or comparing), the output MUST pass the Zod schemas and integrity checks of `05` §6. A failure prints every problem and exits 1 without writing.

## 2. Curated component list

The keys of `curation/components.json`. 68 components:

| Category | Components |
|---|---|
| `inputs` (19) | Autocomplete, Button, Checkbox, FormControl, FormControlLabel, FormHelperText, FormLabel, IconButton, InputAdornment, InputLabel, OutlinedInput, Radio, RadioGroup, Select, Slider, Switch, TextField, ToggleButton, ToggleButtonGroup |
| `data-display` (19) | Avatar, Badge, Chip, Divider, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, TableSortLabel, Tooltip, Typography |
| `feedback` (10) | Alert, AlertTitle, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, LinearProgress, Skeleton, Snackbar |
| `surfaces` (7) | AppBar, Card, CardActions, CardContent, CardHeader, Paper, Toolbar |
| `navigation` (9) | Drawer, Link, Menu, MenuItem, Step, StepLabel, Stepper, Tab, Tabs |
| `layout` (4) | Box, Container, Grid, Stack |

If `@mui/material` 9.6.0 does not export one of these, or does not export `<Name>Props` from `@mui/material/<Name>`, the builder MUST stop and add an Open Question to `PROGRESS.md` rather than drop or rename it.

The generator checks the same at run time. For each problem it prints one line to stderr, sorted, then writes nothing and exits 1 (AC-GEN-4):

- `curation/components.json: '<Name>' is not exported by @mui/material <version>.`
- `curation/components.json: '@mui/material/<Name>' does not export '<Name>Props'.`
- `curation/components.json: '<Name>Props' does not resolve to a type; give it type arguments in specs/08 §3.`

The third problem is reported when the TypeScript program has a semantic diagnostic on the `__Props_<Name>` line of the entry file (§3), for example TS2707 for a generic props type written without its required type arguments. That component is then left out, as for the other two problems.

## 3. Program setup

Uses the TypeScript 6 compiler API (`typescript` devDependency).

1. Write an entry file to `.cache/snapshot-entry.ts` (gitignored, inside the repo so `node_modules` resolves):

   ```ts
   import * as Mui from '@mui/material';
   import Button from '@mui/material/Button';
   import type { ButtonProps } from '@mui/material/Button';
   export type __Props_Button = ButtonProps;
   // ... one default import and one alias per curated component
   ```

   The alias is the bare `<Name>Props`, except for a props type with type parameters that have no defaults. A bare reference to such a type is an error type with no props, so its alias gives the type arguments in this table:

   | Component | Alias target |
   |---|---|
   | Autocomplete | `AutocompleteProps<unknown, boolean \| undefined, boolean \| undefined, boolean \| undefined>` |

   Each argument is the widest one the parameter allows (`unknown` for the option value, `boolean | undefined` for `Multiple`, `DisableClearable` and `FreeSolo`), so every prop keeps its general type. In MUI 9.6.0 Autocomplete is the only curated component that needs this.

2. `ts.createProgram` with `strict`, `jsx: react-jsx`, `module: esnext`, `moduleResolution: bundler`, `skipLibCheck: true`, `noEmit: true`. Get the type checker.
3. Read `meta.muiVersion` from `node_modules/@mui/material/package.json`.

## 4. Components

### 4.1 Exports

`checker.getExportsOfModule(<symbol of the '@mui/material' module specifier>)`: every name except `default`, sorted by code point, unique.

### 4.2 Props and DOM attributes

For each curated component `N`: take the type of `__Props_N` and `checker.getPropertiesOfType(checker.getApparentType(type))`. For each property symbol:

- If any of its declarations is in a file whose path contains `/node_modules/@mui/`, it is a **prop** (§4.4, §4.5). Use that MUI declaration for docs.
- Otherwise, if its declarations are in `/node_modules/@types/react/`, it is a **DOM attribute**. Its set name is the name of the nearest enclosing `InterfaceDeclaration` or `TypeAliasDeclaration` (for example `HTMLAttributes`, `AriaAttributes`, `DOMAttributes`, `ButtonHTMLAttributes`). Add the name to the top-level `domAttributeSets[set]` and the set to the component's `domAttributeSets`.
- Otherwise it is a prop.

### 4.3 Required

`required` is true when the symbol does not have `ts.SymbolFlags.Optional`.

### 4.4 Type and values

Let `t` = `checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(symbol, <entry file>))`.

- If `t` is a union (or a single type) whose members are all string literal types: `values` = the literal values, sorted by code point; `type` = the values as `'a' | 'b' | 'c'` in that order.
- Otherwise: no `values`. `type` = the text of the MUI declaration's type annotation with every whitespace run collapsed to one space, or `checker.typeToString(t, undefined, ts.TypeFormatFlags.NoTruncation)` when there is no annotation.
- `type` longer than 300 characters is cut to 299 characters plus `…`.

Unions that include `string`, `string & {}`, numbers, `true` or `boolean` are open: no `values`. A `false` member is ignored, because it only turns the prop off: `'start' | 'end' | false` gives `values` `["end", "start"]` and `type` `'end' | 'start' | false`.

### 4.5 Docs

- `description`: `ts.displayPartsToString(symbol.getDocumentationComment(checker))` from the MUI declaration, whitespace runs collapsed to one space, cut to 500 characters (499 plus `…`).
- `default`: text of the `@default` tag, trimmed.
- `deprecated` / `deprecationNote`: from the `@deprecated` tag.

### 4.6 Component-level fields

From the JSDoc on the default export of `@mui/material/<N>` (follow the import alias to the declaration):

- `docsUrl`: the first URL in the lines after `Demos:`; `null` if none.
- `inheritsFrom`: the capture of `inherits \[([A-Za-z0-9]+) API\]`; `null` if none.

`import`: `import <N> from '@mui/material/<N>';`.

### 4.7 Slots

If the component has a `slots` prop: the property names of its non-nullable type, each with its JSDoc description (same rules as §4.5, except the cut is at 300 characters, 299 plus `…`, the `05` §1.3 limit), sorted by name. Otherwise `[]`.

### 4.8 Curation merge

Copy `category`, `summary`, `keywords`, `a11yNotes`, `examples` from `curation/components.json`. Missing fields fail schema validation.

## 5. Tokens

Import `createTheme` from `@mui/material/styles` at run time. Build `light = createTheme()` and `dark = createTheme({ palette: { mode: 'dark' } })`. For each mode, flatten:

| Group | Paths, in this order | Values |
|---|---|---|
| `palette` | Walk `theme.palette` depth-first in key order. Every string or number leaf becomes `palette.<keys joined by .>`. Skip `mode`, `contrastThreshold`, `tonalOffset` and functions. | as found |
| `spacing` | For `n` in `0, 0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12`: `spacing(<n>)` | `theme.spacing(n)`, for example `"8px"` |
| `typography` | First the string or number top-level keys of `theme.typography` as `typography.<key>`, in key order. Then for each variant `h1 h2 h3 h4 h5 h6 subtitle1 subtitle2 body1 body2 button caption overline`, each string or number leaf as `typography.<variant>.<key>`. Skip functions. | as found |
| `breakpoints` | `breakpoints.values.<key>` in key order | numbers (pixels) |
| `shape` | every leaf of `theme.shape` as `shape.<key>` | as found |
| `shadows` | `shadows.<i>` for every index | strings |

`usage` comes from the first matching rule in `curation/token-usage.json` (`05` §5). If any token has no match, fail and list every unmatched path.

## 6. Curation content rules

Written by agents in Track B and reviewed by the reviewer agent.

1. **summary**: what the component is for, in one plain sentence. Not how it looks.
2. **keywords**: words an engineer might search for that are not in the name, such as `dropdown` for Select, `modal` for Dialog, `toast` for Snackbar, `currency` for InputAdornment.
3. **a11yNotes**: practical rules for using the component accessibly, written in our own words (for example "Give every IconButton an aria-label that names the action."). At least one per component.
4. **examples**: each a complete TSX module of at most 40 lines that imports only from `react`, `@mui/material` (named imports) and `@mui/icons-material/<Icon>` (default imports), default-exports a function component named `Example`, uses theme tokens rather than literals, and passes the typecheck sandbox with zero errors (AC-DATA-4) and `validate_code` with zero issues (AC-DATA-5, checked once the validator is complete).

## 7. Determinism

- No timestamps, no absolute paths, no machine-specific values in output.
- Every array is sorted as `05` specifies; object keys follow `05` field order.
- `JSON.stringify(value, null, 2) + "\n"`.
- Running the generator twice on the same inputs gives identical bytes (AC-GEN-1).

## 8. Updating MUI

A MUI version bump is a normal PR: change the exact versions of `@mui/material` and `@mui/icons-material` in `package.json`, run `npm run snapshot`, and commit the data diff in the same PR. If the new version gives a curated props type a type parameter with no default, the generator reports the third problem of §2, and the PR adds that component to the table in §3 (a `spec-change`). Type parity and token parity tests (AC-GEN-2, AC-GEN-3) then prove the new snapshot matches the new types.
