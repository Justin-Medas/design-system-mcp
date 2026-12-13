# FR-035: Pattern: login

## Track
D

## Goal
Write the `login` pattern in `data/patterns/login.json` as specs/09 describes.

## Spec references
- specs/09 §1, §2.1, §3, §4
- specs/05 §3
- specs/07 §4
- specs/06 §5 to §11
- specs/03 §2 (D-01, D-15)

## Scope
Create:
- `data/patterns/login.json`: `status: "draft"`; the exact `name` and `summary` and every required trigger and keyword of specs/09 §1 (more only within the schema limits, without sharing a trigger with another pattern, and keeping the specs/09 §1 scores); `components` exactly the specs/09 §2.1 list, each used by the code; `layoutNotes` and `a11yNotes` that state the layout and accessibility requirements of specs/09 §2.1; `exampleCode` following specs/09 §3, default-exporting `LoginPattern`.
- `tests/data/patterns/login.test.ts`, using `checkExampleModule` and `muiNamedImports` (FR-007), the sandbox helper (FR-006), `validate()` and the pattern scoring against `loadData('data')`.

Out of scope:
- Other patterns; the example app screen (FR-050); setting `status: "approved"`, which happens after Justin's review (specs/09 §4).

## Acceptance criteria
- **AC-PAT-1**: Each pattern file passes the schema and contains the exact `name` and `summary`, and every required trigger and keyword of `09` §1. (This task covers `login`; FR-036 to FR-039 extend it.)
- **AC-PAT-2**: Each pattern's `components` equals the set of MUI components its `exampleCode` imports and is a superset of the components listed in `09` §2. (Same.)
- **AC-PAT-3**: Each `exampleCode` follows `09` §3 rules 1, 2, 3 and 7 (checked by parsing the code). (Same.)
- **AC-VC-5**: Every pattern `exampleCode` in `data/` gives zero issues of any severity. (Same.)
- Extends **AC-DATA-4** (owned by FR-008): the `login` `exampleCode` typechecks in the sandbox.
- Extends **AC-RP-1** (owned by FR-034): every `login` trigger ranks `login` first against `data/` as it stands when this task merges.
- **FR-035-1**: Parsing the code shows the essentials of specs/09 §2.1: a `form` element with `onSubmit`; exactly one element with `component="h1"`, on a `Typography` with `variant="h5"`; `Container` with `maxWidth="xs"`; fields in a `Stack` with `spacing={2}`; an email `TextField` with `type="email"` and `autoComplete="email"`; a password `TextField` with `type="password"` and `autoComplete="current-password"`; a `FormControlLabel` whose `control` is a `Checkbox`; a contained `fullWidth` `Button`; a `Link` with the text `Forgot password?`; an `Alert` with `role="alert"`.

## Tests
- `tests/data/patterns/login.test.ts`: `AC-PAT-1 login passes the schema with the exact name, summary, triggers and keywords`, `AC-PAT-2 login components equal its MUI imports and include the specs/09 §2.1 list`, `AC-PAT-3 login exampleCode follows specs/09 §3 rules 1, 2, 3 and 7`, `AC-VC-5 login exampleCode has zero validate_code issues`, `AC-DATA-4 login exampleCode typechecks in the sandbox`, `AC-RP-1 every login trigger ranks login first against data/`, `FR-035-1 login exampleCode has the specs/09 §2.1 essentials`

## Depends on
FR-028, FR-033, FR-041, FR-042, FR-043, FR-044, FR-045

## Review
human

## Visual changes
none

## Size
~280 changed lines: ~150 to 200 lines of TSX inside `exampleCode`, ~40 other JSON lines and ~70 lines of tests.
