# FR-042: unknown-prop and invalid-variant rules

## Track
E

## Goal
Add the `unknown-prop` and `invalid-variant` rules.

## Spec references
- specs/06 §1, §4, §6, §7, §13
- specs/07 §3
- specs/04 §5.4

## Scope
Create or change:
- `src/validate/rules/unknown-prop.ts` (specs/06 §6) and `src/validate/rules/invalid-variant.ts` (specs/06 §7), added to the rule list.
- `tests/unit/validate/property.test.ts`: add both rules' case snippets to the edit corpus.

Out of scope:
- The other rules.

## Acceptance criteria
- Extends **AC-VC-4** (owned by FR-041) with the `unknown-prop` and `invalid-variant` rows of specs/06 §13.
- Extends **AC-VC-7** (owned by FR-040) with both rules' snippets.
- **FR-042-1**: `unknown-prop` is placed on the attribute name, with message `<C> does not accept prop '<name>'.` and fix `Did you mean '<best>'?` from `didYouMean` over C's prop names, or `See get_component('<C>') for the props it accepts.` with no suggestion. The whole element is skipped when it has a `component` attribute. Names in `allowedAttributes`, `key`, `ref`, `children`, `data-*`, `aria-*` and namespaced names are allowed. A spread attribute does not suppress checks on explicit attributes. Exported but uncurated components are skipped.
- **FR-042-2**: `invalid-variant` is placed on the value node (the opening quote, or the literal inside `{}`), with message `'<v>' is not a valid value for <C> prop '<P>'. Allowed: <values joined by ", ">.` and fix `Use '<best>'.` or, with no suggestion, `Use one of: <values joined by ", ">.`. It runs even with a `component` attribute, ignores non-literal values, and skips exported but uncurated components.

## Tests
- `tests/unit/validate/rules/unknown-prop.test.ts`: `AC-VC-4 unknown-prop <case>` (one `it` per specs/06 §13 case), `FR-042-1 position, message, fix and skips`
- `tests/unit/validate/rules/invalid-variant.test.ts`: `AC-VC-4 invalid-variant <case>` (one `it` per specs/06 §13 case), `FR-042-2 position, message, fix and skips`
- `tests/unit/validate/property.test.ts`: `AC-VC-7 validate never throws and its output passes the result schema` (existing; larger corpus)

## Depends on
FR-004, FR-040

## Review
agent

## Visual changes
none

## Size
~250 changed lines.
