# FR-067: Fix: explicit type arguments for generic props types

## Track
B

## Goal
Make the snapshot generator's entry file give Autocomplete's props type its type arguments, and report any `__Props_<Name>` alias that does not resolve to a type, so that FR-028 can generate the snapshot (OQ-13).

## Spec references
- specs/08 §2, §3
- PROGRESS.md OQ-13 (Answered Questions)

## Scope
This fixes FR-021 (#59): its entry file writes `export type __Props_Autocomplete = AutocompleteProps;`, which in MUI 9.6.0 is an error type (TS2707), so FR-022's `extractProps` returns no props for Autocomplete and the output fails the schema.

Change:
- `scripts/snapshot/program.ts`: `buildEntrySource` writes the alias targets of the specs/08 §3 table and the bare `<Name>Props` for every other curated name. `buildProgram` reports the third problem of specs/08 §2 for each curated name whose `__Props_<Name>` line has a semantic diagnostic, and leaves that component out of `components` and `propsTypes`, as for the other two problems. The type-argument table is an optional parameter of `buildEntrySource` and `buildProgram`, defaulting to the specs/08 §3 table, so a test can build with an empty table.
- `tests/data/generator/program.test.ts`.

Out of scope:
- Props extraction itself (FR-022's `scripts/snapshot/props.ts` is unchanged); the snapshot and the `snapshot` scripts (FR-028).

## Acceptance criteria
- **FR-067-1**: `buildEntrySource` writes `export type __Props_Autocomplete = AutocompleteProps<unknown, boolean | undefined, boolean | undefined, boolean | undefined>;` for Autocomplete and `export type __Props_<Name> = <Name>Props;` for every other curated name.
- **FR-067-2**: Built over the real curation, the program reports no problems, and `extractProps` (FR-022) on Autocomplete's props type returns props that include `options` and `renderInput`, each valid against the `Prop` schema.
- **FR-067-3**: Built with an empty type-argument table, the program reports exactly `curation/components.json: 'AutocompleteProps' does not resolve to a type; give it type arguments in specs/08 §3.` and leaves Autocomplete out of `components` and `propsTypes`; the other curated components are unaffected.

## Tests
- `tests/data/generator/program.test.ts`: `FR-067-1 entry file gives Autocomplete its type arguments`, `FR-067-2 Autocomplete props are extracted`, `FR-067-3 a props type that does not resolve is reported`

## Depends on
FR-021, FR-022

## Review
agent

## Visual changes
none

## Size
~110 changed lines (about 30 of source).
