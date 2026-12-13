# FR-044: hardcoded-spacing rule

## Track
E

## Goal
Add the `hardcoded-spacing` rule with the theme-spacing fix.

## Spec references
- specs/06 §1, §9, §13

## Scope
Create or change:
- `src/validate/spacing.ts`: the px values of a literal (numeric literals count as px), divided by 8 and rounded to the nearest 0.5 (halves rounded up: 10px gives 1.5, 6px gives 1; specs/06 §9.3), and the fix texts of specs/06 §9.3.
- `src/validate/rules/hardcoded-spacing.ts`: the spacing keys of specs/06 §9.1 inside `sx` and `style` values (FR-013 traversal), including responsive objects; numeric literals other than `0` in `style`; attributes named like a spacing key or `spacing` on elements resolved to MUI; added to the rule list.
- `tests/unit/validate/property.test.ts`: add the case snippets to the edit corpus.

Out of scope:
- `hardcoded-color` (FR-043).

## Acceptance criteria
- Extends **AC-VC-4** (owned by FR-041) with the `hardcoded-spacing` row of specs/06 §13.
- Extends **AC-VC-7** (owned by FR-040) with the rule's snippets.
- **FR-044-1**: The fix for `'16px'` is `Use theme spacing 2 (for example sx={{ p: 2 }}), which is 16px.`; for `'8px 16px'` it is `Use theme.spacing(1, 2).`; for a value that is not a multiple of 4 (such as `'5px'`) it has the `Nearest theme spacing: ` prefix and no "which is" clause; a numeric `16` in `style` gives the same fix as `'16px'`.
- **FR-044-2**: There is one issue per literal, placed on the literal, with message `Hard-coded spacing '<literal text>'. Use theme spacing.`; `'0px'`, `0`, numbers in `sx`, and strings without px (`'auto'`, `'50%'`, `'1rem'`) are not reported; keys that are not spacing keys (`width`) are not reported.
- **FR-044-3**: Halfway values round up: `'10px'` gives spacing 1.5 and `'6px'` gives 1.

## Tests
- `tests/unit/validate/spacing.test.ts`: `FR-044-3 halfway values round up`
- `tests/unit/validate/spacing.test.ts`: `FR-044-1 fix text for one value, several values and non-multiples of 4`
- `tests/unit/validate/rules/hardcoded-spacing.test.ts`: `AC-VC-4 hardcoded-spacing <case>` (one `it` per specs/06 §13 case), `FR-044-2 one issue per literal with position and message`
- `tests/unit/validate/property.test.ts`: `AC-VC-7 validate never throws and its output passes the result schema` (existing; larger corpus)

## Depends on
FR-040

## Review
agent

## Visual changes
none

## Size
~230 changed lines.
