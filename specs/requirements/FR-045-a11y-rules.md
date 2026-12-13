# FR-045: Accessibility rules

## Track
E

## Goal
Add the `a11y-missing-label` and `a11y-icon-button-label` rules.

## Spec references
- specs/06 §1, §4, §10, §11, §13

## Scope
Create or change:
- `src/validate/rules/a11y-missing-label.ts` (specs/06 §10) and `src/validate/rules/a11y-icon-button-label.ts` (specs/06 §11), added to the rule list.
- `tests/unit/validate/property.test.ts`: add both rules' case snippets to the edit corpus.

Out of scope:
- The other rules.

## Acceptance criteria
- Extends **AC-VC-4** (owned by FR-041) with the `a11y-missing-label` and `a11y-icon-button-label` rows of specs/06 §13.
- Extends **AC-VC-7** (owned by FR-040) with both rules' snippets.
- **FR-045-1**: `a11y-missing-label` checks the MUI and intrinsic elements of specs/06 §10.1 (an intrinsic `input` of type `hidden`, `submit`, `button`, `reset` or `image` is not checked); each of the eight "labeled when" conditions of specs/06 §10.2 has a case that suppresses the issue; the issue is placed on the opening `<`, with message `<Name> has no accessible label.` and the per-element fix of specs/06 §10.3.
- **FR-045-2**: `a11y-icon-button-label` treats each of the five "named when" conditions of specs/06 §11 as named, including the only-child-of-`Tooltip` rule that ignores whitespace-only text; the issue is placed on the opening `<`, with message `IconButton has no accessible name.` and the specs/06 §11 fix.

## Tests
- `tests/unit/validate/rules/a11y-missing-label.test.ts`: `AC-VC-4 a11y-missing-label <case>` (one `it` per specs/06 §13 case), `FR-045-1 checked elements, label conditions, position, message and fix`
- `tests/unit/validate/rules/a11y-icon-button-label.test.ts`: `AC-VC-4 a11y-icon-button-label <case>` (one `it` per specs/06 §13 case), `FR-045-2 name conditions, position, message and fix`
- `tests/unit/validate/property.test.ts`: `AC-VC-7 validate never throws and its output passes the result schema` (existing; larger corpus)

## Depends on
FR-040

## Review
agent

## Visual changes
none

## Size
~300 changed lines.
