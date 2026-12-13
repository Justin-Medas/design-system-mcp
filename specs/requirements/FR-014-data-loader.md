# FR-014: Data loader, integrity checks and indexes

## Track
A

## Goal
Add `loadData(dir)`, which parses every data file, runs integrity checks I-1 to I-8 and returns a frozen DataSet with lookup indexes.

## Spec references
- specs/05 §6, §7
- specs/04 §2, §4 (step 2), §5.4

## Scope
Create:
- `src/data/load.ts`: `loadData(dir)` following specs/05 §6 steps 1 to 4. It reads `components.json` and `tokens.json` (required) and `patterns/*.json` in file-name order (folder optional); schema errors name the file and the JSON path of the first issue; integrity checks I-1 to I-8 each name the file and the item. Failures throw one error carrying every problem as `{ file, path, message }`, so `src/index.ts` can print the specs/04 §4 lines. Also export the integrity checks as a function over already-parsed files, for the snapshot generator (FR-020).
- `src/data/indexes.ts`: `buildIndexes(data)` with `componentByLowerName`, `exportNames`, `propsByComponent` and `allowedAttributes` (specs/04 §5.4). `patternTerms` (FR-033) and `paletteRgb` (FR-043) are added by those tasks.

Out of scope:
- Reading configuration or printing errors (FR-017).

## Acceptance criteria
- **AC-DATA-2**: Fixtures load without errors; for each integrity check I-1 to I-8 (`05` §6) a modified copy of the fixtures fails with an error naming that check's file and item.
- **FR-014-1**: A missing `components.json` or `tokens.json`, invalid JSON, and a schema violation each fail with the file name, and a schema violation also with the JSON path of the first issue; a missing `patterns/` folder loads zero patterns.
- **FR-014-2**: Patterns load in file-name order, and the returned DataSet and its nested arrays and objects are frozen.
- **FR-014-3**: `componentByLowerName` maps each lowercase curated name to its component; `exportNames` holds every export; `propsByComponent` maps each component's props by name; `allowedAttributes` holds each component's prop names plus every name in its DOM attribute sets.

## Tests
- `tests/unit/data/load.test.ts`: `AC-DATA-2 fixtures load without errors`, `AC-DATA-2 I-1 fails naming the file and the component` through `AC-DATA-2 I-8 fails naming the file and the count` (one `it` per check), `FR-014-1 missing, invalid and schema-violating files`, `FR-014-2 pattern order and frozen data`
- `tests/unit/data/indexes.test.ts`: `FR-014-3 lookup indexes`

## Depends on
FR-009, FR-010, FR-011

## Review
agent

## Visual changes
none

## Size
~300 changed lines.
