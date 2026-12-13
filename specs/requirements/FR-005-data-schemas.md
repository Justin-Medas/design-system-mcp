# FR-005: Data schemas and JSON Schema generation

## Track
A

## Goal
Add the Zod schemas for the components, tokens, curation and token-usage files, and the generated JSON Schemas kept in sync by a check.

## Spec references
- specs/05 (intro), §1, §1.1, §1.2, §1.3, §2, §4, §5
- specs/01 §1 (`.meta` descriptions, `z.toJSONSchema`)
- specs/11 §1

## Scope
Create:
- `src/data/schemas.ts`: the enums `Category`, `TokenGroup` and `Mode`; schemas for `components.json` (meta, exports, domAttributeSets, Component, Prop, Slot, Example), `tokens.json` (Token; both modes with the six groups in `TokenGroup` order), `curation/components.json` and `curation/token-usage.json`, with every field rule of specs/05 that a single file can check. A leading `$schema` key is accepted and ignored.
- `scripts/generate-schemas.ts`: writes `schemas/components.schema.json`, `schemas/tokens.schema.json`, `schemas/curation.schema.json` and `schemas/token-usage.schema.json` with `z.toJSONSchema()`; `--check` compares instead of writing, and exits 1 naming each stale or missing file.
- The generated `schemas/*.schema.json`.
- npm scripts `schemas`, `schemas:check` and `check` with the exact commands of specs/11 §1.

Out of scope:
- The pattern schema (FR-011).
- Cross-file integrity checks I-1 to I-8 (FR-014).

## Acceptance criteria
- **AC-DATA-1**: `schemas/*.schema.json` equal fresh output of `scripts/generate-schemas.ts`. (FR-011 extends it with `pattern.schema.json`.)
- **FR-005-1**: The components schema accepts a valid file and rejects, one case each: a name not matching `^[A-Z][A-Za-z0-9]*$`; an import line other than `import <name> from '@mui/material/<name>';`; a summary under 20 or over 200 characters or not ending with `.`; a keyword not matching `^[a-z0-9][a-z0-9 -]{0,29}$`, or more than 15 keywords; zero or more than 3 examples; zero or more than 8 a11y notes; prop `values` unsorted, duplicated or empty; `deprecationNote` without `deprecated`; components or props not sorted by name or not unique; `exports` not sorted by code point or not unique.
- **FR-005-2**: The tokens schema requires both modes with all six groups in `TokenGroup` order, each non-empty, and `usage` of 10 to 200 characters.
- **FR-005-3**: The curation schema applies the specs/05 §1.1 rules to `category`, `summary`, `keywords`, `a11yNotes` and `examples`; the token-usage schema requires a `rules` array of `{ match, usage }`.
- **FR-005-4**: `npm run schemas:check` exits 0 when the checked-in files match fresh output, and exits 1 naming the file when one differs or is missing.

## Tests
- `tests/data/schemas.test.ts`: `AC-DATA-1 checked-in JSON Schemas equal fresh generator output`
- `tests/unit/data/schemas.test.ts`: `FR-005-1 <case>` (one `it` per rejected case, plus the valid file), `FR-005-2 tokens schema groups, order and usage length`, `FR-005-3 curation and token-usage schemas`
- `tests/unit/scripts/generate-schemas.test.ts`: `FR-005-4 check mode exits 1 and names a stale schema file`, `FR-005-4 check mode exits 0 when schemas match`

## Depends on
FR-001

## Review
agent

## Visual changes
none

## Size
~300 changed lines, excluding the generated `schemas/*.schema.json`.
