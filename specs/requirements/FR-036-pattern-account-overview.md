# FR-036: Pattern: account overview

## Track
D

## Goal
Write the `account-overview` pattern in `data/patterns/account-overview.json` as specs/09 describes.

## Spec references
- specs/09 §1, §2.2, §3, §4
- specs/05 §3
- specs/07 §4
- specs/06 §5 to §11
- specs/03 §2 (D-04, D-15)

## Scope
Create:
- `data/patterns/account-overview.json`: `status: "draft"`; the exact `name` and `summary` and every required trigger and keyword of specs/09 §1 (more only within the schema limits, without sharing a trigger with another pattern, and keeping the specs/09 §1 scores); `components` exactly the specs/09 §2.2 list, each used by the code; `layoutNotes` and `a11yNotes` that state the layout and accessibility requirements of specs/09 §2.2; `exampleCode` following specs/09 §3, default-exporting `AccountOverviewPattern`.
- `tests/data/patterns/account-overview.test.ts`, using `checkExampleModule` and `muiNamedImports` (FR-007), the sandbox helper (FR-006), `validate()` and the pattern scoring against `loadData('data')`.

Out of scope:
- Other patterns; the example app screen (FR-051); setting `status: "approved"`, which happens after Justin's review (specs/09 §4).

## Acceptance criteria
- Extends **AC-PAT-1**, **AC-PAT-2**, **AC-PAT-3** and **AC-VC-5** (owned by FR-035) with the `account-overview` pattern.
- Extends **AC-DATA-4** (owned by FR-008): the `account-overview` `exampleCode` typechecks in the sandbox.
- Extends **AC-RP-1** (owned by FR-034): every `account-overview` trigger ranks `account-overview` first against `data/` as it stands when this task merges.
- **FR-036-1**: Parsing the code shows the essentials of specs/09 §2.2: exactly one element with `component="h1"`; account names on elements with `component="h2"`; masked numbers in the form `•••• <four digits>` with an accessible name `Account ending in <four digits>`; a `Grid` of account `Card`s; `CardActions` with "View details" and "Transfer" buttons whose `aria-label` includes the account name; currency formatted with `new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })` (specs/09 §3 rule 8).

## Tests
- `tests/data/patterns/account-overview.test.ts`: `AC-PAT-1 account-overview passes the schema with the exact name, summary, triggers and keywords`, `AC-PAT-2 account-overview components equal its MUI imports and include the specs/09 §2.2 list`, `AC-PAT-3 account-overview exampleCode follows specs/09 §3 rules 1, 2, 3 and 7`, `AC-VC-5 account-overview exampleCode has zero validate_code issues`, `AC-DATA-4 account-overview exampleCode typechecks in the sandbox`, `AC-RP-1 every account-overview trigger ranks account-overview first against data/`, `FR-036-1 account-overview exampleCode has the specs/09 §2.2 essentials`

## Depends on
FR-028, FR-033, FR-041, FR-042, FR-043, FR-044, FR-045

## Review
human

## Visual changes
none

## Size
~280 changed lines: ~150 to 200 lines of TSX inside `exampleCode`, ~40 other JSON lines and ~70 lines of tests.
