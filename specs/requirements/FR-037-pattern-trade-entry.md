# FR-037: Pattern: trade entry

## Track
D

## Goal
Write the `trade-entry` pattern in `data/patterns/trade-entry.json` as specs/09 describes.

## Spec references
- specs/09 §1, §2.3, §3, §4
- specs/05 §3
- specs/07 §4
- specs/06 §5 to §11
- specs/03 §2 (D-02, D-15)

## Scope
Create:
- `data/patterns/trade-entry.json`: `status: "draft"`; the exact `name` and `summary` and every required trigger and keyword of specs/09 §1 (more only within the schema limits, without sharing a trigger with another pattern, and keeping the specs/09 §1 scores); `components` exactly the specs/09 §2.3 list, each used by the code; `layoutNotes` and `a11yNotes` that state the layout and accessibility requirements of specs/09 §2.3; `exampleCode` following specs/09 §3, default-exporting `TradeEntryPattern`.
- `tests/data/patterns/trade-entry.test.ts`, using `checkExampleModule` and `muiNamedImports` (FR-007), the sandbox helper (FR-006), `validate()` and the pattern scoring against `loadData('data')`.

Out of scope:
- Other patterns; the example app screen (FR-052); setting `status: "approved"`, which happens after Justin's review (specs/09 §4).

## Acceptance criteria
- Extends **AC-PAT-1**, **AC-PAT-2**, **AC-PAT-3** and **AC-VC-5** (owned by FR-035) with the `trade-entry` pattern.
- Extends **AC-DATA-4** (owned by FR-008): the `trade-entry` `exampleCode` typechecks in the sandbox.
- Extends **AC-RP-1** (owned by FR-034): every `trade-entry` trigger ranks `trade-entry` first against `data/` as it stands when this task merges.
- **FR-037-1**: Parsing the code shows the essentials of specs/09 §2.3: a `Stepper` with two `Step`s labeled `Order details` and `Review`; a symbol `TextField`; an exclusive `ToggleButtonGroup` with `aria-label="Order side"` holding Buy and Sell `ToggleButton`s; a quantity `TextField` with `type="number"`; a `Select` with `MenuItem`s Market, Limit and Stop; a price `TextField` with a `$` `InputAdornment` and a label that names the unit (for example `Limit price (USD)`); buttons `Review order`, `Edit` and `Place order`; a success `Alert`; currency formatted as specs/09 §3 rule 8.

## Tests
- `tests/data/patterns/trade-entry.test.ts`: `AC-PAT-1 trade-entry passes the schema with the exact name, summary, triggers and keywords`, `AC-PAT-2 trade-entry components equal its MUI imports and include the specs/09 §2.3 list`, `AC-PAT-3 trade-entry exampleCode follows specs/09 §3 rules 1, 2, 3 and 7`, `AC-VC-5 trade-entry exampleCode has zero validate_code issues`, `AC-DATA-4 trade-entry exampleCode typechecks in the sandbox`, `AC-RP-1 every trade-entry trigger ranks trade-entry first against data/`, `FR-037-1 trade-entry exampleCode has the specs/09 §2.3 essentials`

## Depends on
FR-028, FR-033, FR-041, FR-042, FR-043, FR-044, FR-045

## Review
human

## Visual changes
none

## Size
~300 changed lines: ~180 to 230 lines of TSX inside `exampleCode`, ~40 other JSON lines and ~70 lines of tests.
