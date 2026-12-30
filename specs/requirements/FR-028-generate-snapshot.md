# FR-028: Generate and commit the snapshot

## Track
B

## Goal
Wire the generator together, run it, and commit `data/components.json` and `data/tokens.json` with the snapshot tests.

## Spec references
- specs/08 §1, §2, §4.8, §7, §8
- specs/05 §1, §1.1, §2, §6
- specs/11 §1, §3

## Scope
Create:
- `scripts/generate-snapshot.ts`: runs FR-020's command line with the FR-021, FR-022 and FR-023 builders, assembling each component with keys in specs/05 §1.1 order and the merged top-level `domAttributeSets`.
- npm scripts `snapshot` and `snapshot:check` with the exact commands of specs/11 §1.
- Run `npm run snapshot` and commit `data/components.json` and `data/tokens.json` (generated; never hand-edited).
- Test curation folders under `tests/fixtures/curation/` for AC-GEN-4 (one naming a component MUI does not export) and AC-GEN-6 (a token-usage file missing a rule).
- If generation fails because of curation content (for example an example that does not typecheck), fix the content in `curation/` within this task. A generator defect means stop and report.

Out of scope:
- Type and token parity (FR-029).
- `validate_code` checks on the examples (FR-057).

## Acceptance criteria
- **AC-GEN-1**: `npm run snapshot:check` exits 0 (regeneration is byte-identical).
- **AC-GEN-4**: Given a curation file naming a component that MUI does not export, the generator exits 1 with the message of `08` §2 and writes nothing. (Message text: specs/08 §2.)
- **AC-GEN-5**: Every curated component is in `components.json` with every field, and `meta.muiVersion` equals the installed `@mui/material` version.
- **AC-GEN-6**: Given a token-usage file missing a rule, the generator exits 1 and lists every unmatched path.
- **AC-DATA-3**: `data/` loads without errors.
- Extends **AC-DATA-4** (owned by FR-008): every component example in `data/components.json` typechecks in the sandbox.

## Tests
- `tests/data/snapshot.test.ts`: `AC-GEN-1 regenerating the snapshot is byte-identical`
- `tests/unit/scripts/generate-snapshot.test.ts`: `AC-GEN-4 a curated name MUI does not export exits 1 with the message and writes nothing`, `AC-GEN-6 a token-usage file missing a rule exits 1 and lists every unmatched path`
- `tests/data/real-data.test.ts`: `AC-DATA-3 data/ loads without errors`, `AC-GEN-5 every curated component has every field and muiVersion matches the installed MUI`
- `tests/data/examples.test.ts`: `AC-DATA-4 data component examples typecheck in the sandbox`

## Depends on
FR-020, FR-021, FR-022, FR-023, FR-024, FR-025, FR-026, FR-027, FR-067, FR-068

## Review
agent

## Visual changes
none

## Size
~200 changed lines, excluding the generated `data/components.json` and `data/tokens.json`.
