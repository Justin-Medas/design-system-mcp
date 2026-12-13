# FR-038: Pattern: transaction history

## Track
D

## Goal
Write the `transaction-history` pattern in `data/patterns/transaction-history.json` as specs/09 describes.

## Spec references
- specs/09 §1, §2.4, §3, §4
- specs/05 §3
- specs/07 §4
- specs/06 §5 to §11
- specs/03 §2 (D-03, D-15)

## Scope
Create:
- `data/patterns/transaction-history.json`: `status: "draft"`; the exact `name` and `summary` and every required trigger and keyword of specs/09 §1 (more only within the schema limits, without sharing a trigger with another pattern, and keeping the specs/09 §1 scores); `components` exactly the specs/09 §2.4 list, each used by the code; `layoutNotes` and `a11yNotes` that state the layout and accessibility requirements of specs/09 §2.4; `exampleCode` following specs/09 §3, default-exporting `TransactionHistoryPattern`.
- `tests/data/patterns/transaction-history.test.ts`, using `checkExampleModule` and `muiNamedImports` (FR-007), the sandbox helper (FR-006), `validate()` and the pattern scoring against `loadData('data')`.

Out of scope:
- Other patterns; the example app screen (FR-053); setting `status: "approved"`, which happens after Justin's review (specs/09 §4).

## Acceptance criteria
- Extends **AC-PAT-1**, **AC-PAT-2**, **AC-PAT-3** and **AC-VC-5** (owned by FR-035) with the `transaction-history` pattern.
- Extends **AC-DATA-4** (owned by FR-008): the `transaction-history` `exampleCode` typechecks in the sandbox.
- Extends **AC-RP-1** (owned by FR-034): every `transaction-history` trigger ranks `transaction-history` first against `data/` as it stands when this task merges.
- **FR-038-1**: Parsing the code shows the essentials of specs/09 §2.4: a search `TextField` labeled `Search transactions` with an `InputAdornment`; `From` and `To` `TextField`s with `type="date"`; a `Table` with `aria-label="Transactions"`; header cells Date, Description, Category and Amount, with Amount right-aligned; a `TableSortLabel` on Date and `sortDirection` on its cell; a `TablePagination` with 10 rows per page; the text `No transactions match your filters.` in a cell spanning all columns; an element with `aria-live="polite"`; categories as `Chip`s; currency formatted as specs/09 §3 rule 8.

## Tests
- `tests/data/patterns/transaction-history.test.ts`: `AC-PAT-1 transaction-history passes the schema with the exact name, summary, triggers and keywords`, `AC-PAT-2 transaction-history components equal its MUI imports and include the specs/09 §2.4 list`, `AC-PAT-3 transaction-history exampleCode follows specs/09 §3 rules 1, 2, 3 and 7`, `AC-VC-5 transaction-history exampleCode has zero validate_code issues`, `AC-DATA-4 transaction-history exampleCode typechecks in the sandbox`, `AC-RP-1 every transaction-history trigger ranks transaction-history first against data/`, `FR-038-1 transaction-history exampleCode has the specs/09 §2.4 essentials`

## Depends on
FR-028, FR-033, FR-041, FR-042, FR-043, FR-044, FR-045

## Review
human

## Visual changes
none

## Size
~300 changed lines: ~180 to 230 lines of TSX inside `exampleCode`, ~40 other JSON lines and ~70 lines of tests.
