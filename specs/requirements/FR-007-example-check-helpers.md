# FR-007: Example-code check helpers

## Track
A

## Goal
Add test helpers that parse a TSX example and check the module rules shared by curated component examples and pattern examples, so Tracks B and D test content the same way.

## Spec references
- specs/08 §6 item 4
- specs/09 §3 rules 1, 2, 3 and 7
- specs/02 §1.9 (AC-PAT-2, AC-PAT-3)

## Scope
Create `tests/helpers/example-checks.ts`, parsing with `@babel/parser` (`jsx`, `typescript`), exporting:
- `muiNamedImports(code)`: the capitalized names imported with named, non-type imports from `@mui/material`, sorted and unique (the "MUI components its exampleCode imports" of AC-PAT-2).
- `checkExampleModule(code, { exportName, maxLines })`: a list of violations, each naming its rule: the default export is a function component named `exportName`; imports come only from `react`, `@mui/material` (named imports only) and `@mui/icons-material/<Icon>` (default imports only); no `fetch`, `Date.now()`, `new Date()` without arguments or `Math.random()`; at most `maxLines` lines.

Out of scope:
- Typechecking (FR-006) and `validate_code` (Track E).

## Acceptance criteria
- **FR-007-1**: `muiNamedImports` returns the sorted, unique, capitalized named imports from `@mui/material`, and ignores type-only imports and specifiers, lowercase exports (`useTheme`, `styled`), `react`, icon imports and other modules.
- **FR-007-2**: `checkExampleModule` returns no violations for a compliant module, and exactly one violation naming the rule for each of: a missing or differently named default export; an import from another module; a default or subpath import from `@mui/material`; a named import from `@mui/icons-material/<Icon>`; `fetch(...)`; `Date.now()`; `new Date()`; `Math.random()`; more than `maxLines` lines. `new Date('2026-11-30')` is allowed.

## Tests
- `tests/unit/helpers/example-checks.test.ts`: `FR-007-1 muiNamedImports returns capitalized named MUI imports only`, `FR-007-2 accepts a compliant module`, `FR-007-2 reports the default export name`, `FR-007-2 reports disallowed import sources and forms`, `FR-007-2 reports fetch, Date.now, argument-less new Date and Math.random`, `FR-007-2 reports too many lines`

## Depends on
FR-001

## Review
agent

## Visual changes
none

## Size
~220 changed lines.
