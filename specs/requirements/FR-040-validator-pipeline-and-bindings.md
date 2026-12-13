# FR-040: Validator pipeline and bindings

## Track
E

## Goal
Add `validate(code, data)` with MUI bindings and element-name resolution, ready for the rules to plug in.

## Spec references
- specs/06 §1, §2, §4
- specs/01 §8
- specs/04 §2

## Scope
Create:
- `src/validate/bindings.ts`: the bindings of the specs/06 §4 table, built from the whole file, and element-name resolution by specs/06 §4 rules 1 to 6, telling curated components (with props data) from names that are only exported.
- `src/validate/index.ts`: `validate(code, data)` running the specs/06 §2 pipeline: parse (FR-013), bindings, one walk with every rule's visitors, finalize (FR-012), and a result that includes `muiVersion`. A rule is a name plus visitors created from a context holding the data, the bindings, element resolution and a report function. The rule list starts empty and can be passed in for tests. A rule that throws is not caught here (the tool turns it into `INTERNAL`).
- `tests/unit/validate/property.test.ts`, whose edit corpus starts with `tests/fixtures/code/*.tsx`.

Out of scope:
- The rules (FR-041 to FR-045) and the tool (FR-041).

## Acceptance criteria
- **AC-VC-3**: `parse-error.tsx` gives exactly one `parse-error` issue and does not throw.
- **AC-VC-7**: Property test (`fast-check`, at least 500 runs) over arbitrary strings and random edits of the fixture snippets: `validate` never throws and its output always passes the output schema. (FR-041 to FR-045 extend the edit corpus with their case snippets.)
- **FR-040-1**: Bindings follow every row of the specs/06 §4 table: named and aliased imports from `@mui/material`; default imports from `@mui/material/<Name>`; namespace imports; lowercase subpaths such as `@mui/material/styles` ignored; type-only imports and specifiers ignored; names from other imports and from every declaration kind listed (including destructuring) are non-MUI.
- **FR-040-2**: Resolution follows specs/06 §4 rules 1 to 6, including an unbound capitalized curated name (`<Button>` with no import), `<M.Button>` through a namespace, lowercase intrinsic names, and a local `Button` declaration resolving to non-MUI; each resolved name says whether it is curated or only exported (`ButtonBase` in the fixtures).
- **FR-040-3**: Issues reported by rules come out deduplicated, sorted and counted (checked with a stub rule), and `muiVersion` equals the data's.

## Tests
- `tests/unit/validate/bindings.test.ts`: `FR-040-1 <source row>` (one `it` per specs/06 §4 table row), `FR-040-2 element name resolution rules`
- `tests/unit/validate/index.test.ts`: `AC-VC-3 parse-error.tsx gives exactly one parse-error issue and does not throw`, `FR-040-3 stub rule issues are finalized`
- `tests/unit/validate/property.test.ts`: `AC-VC-7 validate never throws and its output passes the result schema`

## Depends on
FR-013, FR-014, FR-018

## Review
agent

## Visual changes
none

## Size
~280 changed lines.
