# FR-043: hardcoded-color rule

## Track
E

## Goal
Add the `hardcoded-color` rule with color parsing and the nearest-palette-token fix.

## Spec references
- specs/06 §1, §8, §13
- specs/04 §5.4 (`paletteRgb`)

## Scope
Create or change:
- `src/validate/color.ts`: the two patterns of specs/06 §8.2; parsing the first match to RGB (hex of 3, 4, 6 or 8 digits ignoring alpha; `rgb`/`rgba` with numbers or percentages; `hsl`/`hsla` converted to RGB); the nearest light palette token by squared Euclidean distance, ties to the earlier token in snapshot order; the fix texts of specs/06 §8.3.
- `src/data/indexes.ts`: add `paletteRgb` (light mode, opaque color values only, snapshot order).
- `src/validate/rules/hardcoded-color.ts`: the places of specs/06 §8.1, using the style traversal of FR-013 and the color attributes on elements resolved to MUI; added to the rule list.
- `tests/unit/validate/property.test.ts`: add the case snippets to the edit corpus.

Out of scope:
- `hardcoded-spacing` (FR-044).

## Acceptance criteria
- Extends **AC-VC-4** (owned by FR-041) with the `hardcoded-color` row of specs/06 §13.
- Extends **AC-VC-7** (owned by FR-040) with the rule's snippets.
- **FR-043-1**: Color parsing gives RGB for `#fff`, `#ffff` (alpha ignored), `#1976d2`, `#1976d2cc`, `rgb(25, 118, 210)`, `rgba(25,118,210,0.5)`, percentage `rgb()`, `hsl(0, 100%, 50%)` (255, 0, 0) and `hsl(240, 100%, 50%)` (0, 0, 255); a match that does not parse gives no fix.
- **FR-043-2**: The fix is `Use the theme token '<path>' (for example sx={{ color: '<path>' }}).` at distance 0 and `Nearest theme token: '<path>' (<token value>).` otherwise, with the path written without `palette.`; tokens with alpha below 1 are never chosen; ties go to the earlier token.
- **FR-043-3**: There is one issue per literal string, placed on the literal, with message `Hard-coded color '<first match>'. Use a theme palette token.`; template literals with expressions, numbers, identifiers and member expressions are never reported.

## Tests
- `tests/unit/validate/color.test.ts`: `FR-043-1 color parsing`, `FR-043-2 nearest token and fix text`
- `tests/unit/validate/rules/hardcoded-color.test.ts`: `AC-VC-4 hardcoded-color <case>` (one `it` per specs/06 §13 case), `FR-043-3 one issue per literal with position and message`
- `tests/unit/data/indexes.test.ts`: `FR-043-2 paletteRgb holds opaque light tokens in snapshot order`
- `tests/unit/validate/property.test.ts`: `AC-VC-7 validate never throws and its output passes the result schema` (existing; larger corpus)

## Depends on
FR-040

## Review
agent

## Visual changes
none

## Size
~290 changed lines.
