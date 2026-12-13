# FR-009: Component fixtures, part 2

## Track
A

## Goal
Add the remaining six components of specs/05 §7.1 to the components fixture.

## Spec references
- specs/05 (intro), §1, §1.1, §1.2, §1.3, §6 (I-1, I-2, I-8), §7.1
- specs/08 §4.4 (type text), §6 item 4

## Scope
Change:
- `tests/fixtures/data/components.json`: add MenuItem, Select, Stack, TextField, Tooltip and Typography with the same rules and formatting as FR-008 (specs/05 intro), and set `componentCount` to 13.
- `tests/data/fixtures/components.test.ts`: extend the specs/05 §7.1 checks to the six new components.

Out of scope:
- Changing the seven components of FR-008, unless a test shows an error in them.

## Acceptance criteria
- Extends **AC-DATA-4** (owned by FR-008): the examples of the six new components typecheck (covered by the existing test).
- **FR-009-1**: The fixture has exactly the 13 components of specs/05 §7.1, sorted by name, with `componentCount` 13; the six new components have their specs/05 §7.1 categories, at least the listed props, exactly the listed `values`, `required: true` for Tooltip `children` and `title`, and the listed per-component `domAttributeSets`; their examples pass `checkExampleModule` with `exportName: "Example"` and `maxLines: 40`.

## Tests
- `tests/data/fixtures/components.test.ts`: `FR-009-1 all 13 fixture components match specs/05 §7.1`
- `tests/data/examples.test.ts`: `AC-DATA-4 fixture component examples typecheck in the sandbox` (existing; must pass with the new examples)

## Depends on
FR-008

## Review
agent

## Visual changes
none

## Size
~180 changed lines: ~140 lines of fixture JSON and ~40 lines of tests.
