# FR-057: Component and fixture examples validate clean

## Track
G

## Goal
Check that every component example in `data/` and every fixture pattern `exampleCode` has zero `validate_code` issues.

## Spec references
- specs/02 §1.2 (AC-DATA-5)
- specs/08 §6 item 4
- specs/05 §7.3
- specs/06 §5 to §11

## Scope
Change:
- `tests/data/examples.test.ts`: add the AC-DATA-5 tests (component examples against `data/`, fixture patterns against `tests/fixtures/data/`).
- Content fixes only, if an example has issues: edit `curation/components.json` and run `npm run snapshot`, or edit the fixture pattern's `exampleCode`. Never hand-edit `data/components.json`.

Out of scope:
- Validator changes; pattern examples in `data/` (AC-VC-5, FR-035 to FR-039).

## Acceptance criteria
- **AC-DATA-5**: Every component example in `data/` and every fixture pattern `exampleCode` has zero `validate_code` issues (pattern examples in `data/` are AC-VC-5).

## Tests
- `tests/data/examples.test.ts`: `AC-DATA-5 every component example in data/ has zero validate_code issues`, `AC-DATA-5 every fixture pattern exampleCode has zero validate_code issues`

## Depends on
FR-028, FR-041, FR-042, FR-043, FR-044, FR-045

## Review
agent

## Visual changes
none

## Size
~60 changed lines, plus any curation example fixes and the regenerated snapshot.
