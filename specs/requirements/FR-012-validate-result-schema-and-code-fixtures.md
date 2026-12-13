# FR-012: validate_code result schema and code fixtures

## Track
A

## Goal
Add the issue and result schema of `validate_code` with its ordering rules, and the three code fixtures with their expected outputs.

## Spec references
- specs/01 §8
- specs/06 §2 (steps 4 and 5), §3, §5 to §11 (messages and fixes), §12
- specs/07 §3
- specs/05 §7.4
- specs/11 §2 (the code fixtures' exclusion from lint and typecheck)

## Scope
Create:
- `src/validate/issues.ts`: the `Rule` names with their severities (specs/01 §8 table); `Issue` and `ValidationResult` Zod schemas matching the specs/01 §8 output; a finalize function that drops exact duplicates (same `rule`, `line`, `column`), sorts by line, then column, then rule in code-point order, and computes `errorCount`, `warningCount` and `valid`.
- `tests/fixtures/code/known-good.tsx`, `known-bad.tsx`, `parse-error.tsx` with the exact contents of specs/06 §12 (LF line endings, one final newline).
- `tests/fixtures/code/*.expected.json`: the full expected `validate_code` output for each file against the fixture data. For known-bad, each `message` and `fix` is written from specs/06 §5 to §11 (the `hardcoded-color` fix uses the light palette of the token fixture, FR-010). For parse-error, the message Babel 8.1.7 gives, without the trailing ` (line:column)`.
- `tests/data/fixtures/code.test.ts`.

Change:
- `eslint.config.js`: add `"tests/fixtures/code/**"` to the global `ignores` list.
- `tsconfig.json`: add `"exclude": ["tests/fixtures/code"]`.
- Both changes are the approved, narrow exclusion of specs/11 §2 (OQ-7, answered by Justin on 2026-12-13): the fixtures are deliberately bad input whose exact text is required, so they cannot pass lint or typecheck. This is not a gate weakening. Exclude nothing else, and change nothing else in either file.

Out of scope:
- The validator itself (FR-013, Track E).

## Acceptance criteria
- **FR-012-1**: The `ValidationResult` schema accepts each `.expected.json` and rejects: an unknown rule; a severity other than the rule's own; a line or column below 1; counts that do not match the issues; `valid` not equal to `errorCount === 0`.
- **FR-012-2**: The finalize function drops exact duplicates, sorts by line, column, then rule in code-point order, and sets the counts and `valid`.
- **FR-012-3**: The three fixtures have LF line endings and one final newline. Every issue position in `known-bad.expected.json` points at the token specs/06 §12.1 implies: 1:46 `Buton`, 6:23 `'#1976d2'`, 6:43 `'16px'`, 7:23 `"big"`, 7:29 `colour`, 8:7 `<TextField`, 9:7 `<IconButton`; the file has `errorCount` 5, `warningCount` 2, `valid` false and the three fixes stated in specs/06 §12.1.

## Tests
- `tests/unit/validate/issues.test.ts`: `FR-012-1 result schema accepts the expected files and rejects bad results`, `FR-012-2 finalize dedupes, sorts and counts`
- `tests/data/fixtures/code.test.ts`: `FR-012-3 code fixtures and known-bad expected positions`

## Depends on
FR-010

## Review
agent

## Visual changes
none

## Size
~290 changed lines: ~60 lines of code, ~125 lines of fixtures, ~100 lines of tests and 2 lines of config.
