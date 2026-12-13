# FR-058: Deterministic eval suite

## Track
G

## Goal
Add the deterministic eval cases D-01 to D-15, run through the full protocol path against the real `data/`.

## Spec references
- specs/03 §1, §2
- specs/04 §9
- specs/09 §1

## Scope
Create:
- `tests/evals/deterministic.test.ts` (Vitest project `evals`): one `it` per case, each calling the tool through an SDK `Client` connected with `InMemoryTransport` to `createServer({ data: loadData('data') })`, with the exact code of specs/03 §2 for D-05, D-06, D-07, D-10, D-11 and D-12. D-06 computes the expected token path from `data/tokens.json`; D-13 imports `createTheme` from `@mui/material/styles`.

Out of scope:
- Changing the cases (adding is a normal PR; removing or weakening is a `spec-change`, specs/03 §2).

## Acceptance criteria
- **AC-EVAL-1**: Deterministic cases D-01 to D-15 all pass.

## Tests
- `tests/evals/deterministic.test.ts`: `AC-EVAL-1 D-01 sign in screen recommends login` through `AC-EVAL-1 D-15 every pattern exampleCode has zero issues` (one `it` per case, each named with its case ID)

## Depends on
FR-030, FR-031, FR-032, FR-034, FR-035, FR-036, FR-037, FR-038, FR-039, FR-041, FR-042, FR-043, FR-044, FR-045

## Review
agent

## Visual changes
none

## Size
~220 changed lines.
