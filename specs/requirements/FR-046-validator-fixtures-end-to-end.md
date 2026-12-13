# FR-046: Known-good and known-bad fixtures end to end

## Track
E

## Goal
Check the complete validator against the specs/06 §12 fixtures through the MCP client.

## Spec references
- specs/06 §12
- specs/01 §8

## Scope
Create:
- `tests/contract/validate-code-fixtures.memory.test.ts`: calls `validate_code` on each `tests/fixtures/code/*.tsx` file and compares the result with its `.expected.json`.
- If an `.expected.json` value contradicts specs/06 §5 to §11, correct that file and say so in the PR. Never change the `.tsx` fixtures.

Out of scope:
- Rule changes beyond what a fixture mismatch shows to be a defect against specs/06.

## Acceptance criteria
- **AC-VC-1**: `known-bad.tsx` gives exactly the issues of `06` §12.1, in order, with the stated counts and fixes.
- **AC-VC-2**: `known-good.tsx` gives `valid: true` and no issues.

## Tests
- `tests/contract/validate-code-fixtures.memory.test.ts`: `AC-VC-1 known-bad.tsx gives exactly the specs/06 §12.1 issues, counts and fixes`, `AC-VC-2 known-good.tsx is valid with no issues`

## Depends on
FR-041, FR-042, FR-043, FR-044, FR-045

## Review
agent

## Visual changes
none

## Size
~80 changed lines.
