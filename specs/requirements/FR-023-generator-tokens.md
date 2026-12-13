# FR-023: Generator: tokens and token-usage rules

## Track
B

## Goal
Flatten the default light and dark themes into tokens as specs/08 §5 describes, and attach usage text from `curation/token-usage.json`.

## Spec references
- specs/08 §5, §6, §7
- specs/05 §2, §5

## Scope
Create:
- `scripts/snapshot/tokens.ts`: `light = createTheme()` and `dark = createTheme({ palette: { mode: 'dark' } })`; the six groups and path orders of specs/08 §5; usage from the first matching rule, where `*` matches one or more characters including dots; problems that list every unmatched path.
- `curation/token-usage.json`: rules in the specs/05 §5 shape that match every token of both modes, specific rules before broader ones, each `usage` 10 to 200 characters and saying what the token is for.
- `tests/unit/scripts/snapshot-tokens.test.ts` and `tests/data/curation/token-usage.test.ts`.

Out of scope:
- Wiring and the command-level AC-GEN-6 test (FR-028).

## Acceptance criteria
- **FR-023-1**: Palette paths come from a depth-first, key-order walk of `theme.palette` that keeps string and number leaves and skips `mode`, `contrastThreshold`, `tonalOffset` and functions; spacing paths are `spacing(n)` for n = 0, 0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12 with `theme.spacing(n)` values; typography has the top-level string and number keys first, then the leaves of the 13 variants in the specs/08 §5 order; breakpoints are `breakpoints.values.<key>`; shape is every leaf of `theme.shape`; shadows are `shadows.<i>` for every index.
- **FR-023-2**: Values equal the theme's values at the same path in each mode, and only palette differs between modes.
- **FR-023-3**: `*` matches one or more characters including dots, never zero (`palette.*` matches `palette.primary.main`; `palette.primary.*` does not match `palette.primary`); the first matching rule wins.
- **FR-023-4**: With rules that leave paths unmatched, every unmatched path is reported, not only the first.
- **FR-023-5**: `curation/token-usage.json` passes the token-usage schema and matches every token of both modes.

## Tests
- `tests/unit/scripts/snapshot-tokens.test.ts`: `FR-023-1 token paths and order per group`, `FR-023-2 values per mode`, `FR-023-3 path pattern matching`, `FR-023-4 every unmatched path is reported`
- `tests/data/curation/token-usage.test.ts`: `FR-023-5 token-usage rules cover every token`

## Depends on
FR-005, FR-018

## Review
agent

## Visual changes
none

## Size
~250 changed lines.
