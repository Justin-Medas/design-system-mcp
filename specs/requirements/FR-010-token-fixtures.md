# FR-010: Token fixtures

## Track
A

## Goal
Write `tests/fixtures/data/tokens.json` with the paths of specs/05 §7.2 and values from MUI 9.6.0's default theme.

## Spec references
- specs/05 §2, §7.2
- specs/08 §5 (path formats)

## Scope
Create:
- `tests/fixtures/data/tokens.json`: `meta` (`muiVersion` `9.6.0`, `generatorVersion` 1); both modes; exactly the paths of specs/05 §7.2 in each mode; values copied from `createTheme()` and `createTheme({ palette: { mode: 'dark' } })` of the installed `@mui/material`; a `usage` for each token. 2-space indentation with one Token object per line (specs/05 intro).
- `tests/data/fixtures/tokens.test.ts`.

Out of scope:
- The token generator (FR-023).

## Acceptance criteria
- **FR-010-1**: The fixture parses with the tokens schema of FR-005.
- **FR-010-2**: Each mode has exactly the paths of specs/05 §7.2 in each group, and both modes have the same paths in the same order.
- **FR-010-3**: Every value equals the installed theme's value at the same path, for light and dark: palette leaves, `theme.spacing(n)` for `spacing(n)`, typography values, `breakpoints.values`, `shape` and `theme.shadows[i]`.
- **FR-010-4**: Only palette values differ between the modes, and `palette.background.default` does differ.

## Tests
- `tests/data/fixtures/tokens.test.ts`: `FR-010-1 tokens fixture parses with the schema`, `FR-010-2 both modes have exactly the specs/05 §7.2 paths`, `FR-010-3 values equal the default theme`, `FR-010-4 only palette differs between modes`

## Depends on
FR-005

## Review
agent

## Visual changes
none

## Size
~160 changed lines: ~90 lines of fixture JSON and ~70 lines of tests.
