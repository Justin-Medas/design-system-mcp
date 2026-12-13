# FR-011: Pattern schema and pattern fixtures

## Track
A

## Goal
Add the pattern Zod schema and its JSON Schema, and the three fixture patterns whose scoring fields are fixed by specs/07 §4.6.

## Spec references
- specs/05 §3, §7.3
- specs/07 §2, §4.6
- specs/06 §5 to §11 (so fixture `exampleCode` validates clean later)

## Scope
Create or change:
- `src/data/schemas.ts`: add the pattern schema with every rule of specs/05 §3 that one file can check, including triggers already normalized (`normalize(t) === t`, FR-004), and `reviewedBy`/`reviewedAt` required when `status` is `approved` and absent otherwise.
- `scripts/generate-schemas.ts`: also write `schemas/pattern.schema.json`; regenerate.
- `tests/fixtures/data/patterns/fixture-sign-in.json`, `fixture-order-form.json`, `fixture-data-table.json`: `status: "draft"`; exactly the id, name, summary, triggers and keywords of specs/07 §4.6; the components of specs/05 §7.3; `exampleCode` that uses only those components and is written to pass `validate_code` against the fixtures with zero issues (checked by FR-057). 2-space indentation (specs/05 intro).

Out of scope:
- The id-equals-file-name rule and cross-file checks (FR-014).

## Acceptance criteria
- Extends **AC-DATA-1** (owned by FR-005): `schemas/pattern.schema.json` equals fresh generator output.
- Extends **AC-DATA-4** (owned by FR-008): the three fixture `exampleCode` values typecheck in the sandbox.
- **FR-011-1**: The pattern schema accepts each fixture pattern and rejects, one case each: an id not matching `^[a-z][a-z0-9-]{1,39}$`; a trigger that is not normalized (`Sign In`); fewer than 5 triggers; duplicate triggers; a keyword not matching `^[a-z0-9]{2,30}$`; fewer than 3 layout notes; an `approved` pattern without `reviewedBy` or `reviewedAt`; a `draft` pattern with them; a `reviewedAt` not in `YYYY-MM-DD` form.
- **FR-011-2**: Each fixture pattern has exactly the id, name, summary, triggers and keywords of specs/07 §4.6, and status `draft`.
- **FR-011-3**: Each fixture pattern's `components` equals `muiNamedImports(exampleCode)` (FR-007) and the specs/05 §7.3 list for that pattern.

## Tests
- `tests/unit/data/schemas.test.ts`: `FR-011-1 <case>` (one `it` per case)
- `tests/data/schemas.test.ts`: `AC-DATA-1 checked-in JSON Schemas equal fresh generator output` (existing; now covers `pattern.schema.json`)
- `tests/data/fixtures/patterns.test.ts`: `FR-011-2 fixture patterns have the specs/07 §4.6 scoring fields`, `FR-011-3 fixture pattern components equal their MUI imports`
- `tests/data/examples.test.ts`: `AC-DATA-4 fixture pattern exampleCode typechecks in the sandbox`

## Depends on
FR-004, FR-005, FR-006, FR-007

## Review
agent

## Visual changes
none

## Size
~240 changed lines, excluding the regenerated JSON Schema.
