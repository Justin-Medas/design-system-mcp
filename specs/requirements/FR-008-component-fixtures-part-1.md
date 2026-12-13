# FR-008: Component fixtures, part 1

## Track
A

## Goal
Write `tests/fixtures/data/components.json` with its shared top-level fields and the first seven components of specs/05 §7.1.

## Spec references
- specs/05 (intro), §1, §1.1, §1.2, §1.3, §6 (I-1, I-2, I-8), §7.1
- specs/08 §4.4 (type text), §6 item 4

## Scope
Create:
- `tests/fixtures/data/components.json`:
  - `meta`: `muiVersion` `9.6.0`, `generatorVersion` 1, `componentCount` 7.
  - The full `exports` list of specs/05 §7.1 (the 13 component names plus the nine others) and all seven `domAttributeSets` of specs/05 §7.1.
  - Components Box, Button, Card, Checkbox, FormControlLabel, IconButton, InputLabel, each with at least the props of the specs/05 §7.1 table (`type`, `required`, `default` and `description` written to match MUI 9.6.0's types; IconButton `edge` with values `end`, `start` as the table lists, see specs/05 intro0), the per-component `domAttributeSets` of specs/05 §7.1, `slots`, at least one a11y note and one example.
  - `inheritsFrom` is the JSDoc parent only when that name is in the fixture `exports` (I-1); otherwise `null`.
  - Examples follow specs/08 §6 item 4 and typecheck.
  - Formatting (specs/05 intro): 2-space indentation, with each Prop, Slot and Example object on one line.
- `tests/data/examples.test.ts` with the AC-DATA-4 test for fixture component examples (uses FR-006).

Out of scope:
- MenuItem, Select, Stack, TextField, Tooltip, Typography (FR-009).
- Loading and integrity checks (FR-014).

## Acceptance criteria
- **AC-DATA-4**: Every component example and pattern `exampleCode`, in `data/` and in the fixtures, has zero typecheck errors in the sandbox. (This task covers the fixture component examples; FR-009, FR-011, FR-028 and FR-035 to FR-039 extend it.)
- **FR-008-1**: The fixture parses with the components schema of FR-005.
- **FR-008-2**: It has exactly the `exports` and top-level `domAttributeSets` of specs/05 §7.1, and the seven components with their specs/05 §7.1 categories, at least the listed props, exactly the listed `values` for the props that have them, `required: true` for FormControlLabel `control`, and the listed per-component `domAttributeSets`.
- **FR-008-3**: Every example passes `checkExampleModule` (FR-007) with `exportName: "Example"` and `maxLines: 40`.

## Tests
- `tests/data/examples.test.ts`: `AC-DATA-4 fixture component examples typecheck in the sandbox`
- `tests/data/fixtures/components.test.ts`: `FR-008-1 components fixture parses with the schema`, `FR-008-2 exports, attribute sets and the first seven components match specs/05 §7.1`, `FR-008-3 fixture examples follow the example module rules`

## Depends on
FR-005, FR-006, FR-007

## Review
agent

## Visual changes
none

## Size
~260 changed lines: ~170 lines of fixture JSON and ~90 lines of tests.
