# FR-059: Pattern-wide ranking and validator performance

## Track
G

## Goal
Check the specs/09 §1 scores and every trigger's ranking across all five patterns, and the validator's time on a realistic 20 KB snippet.

## Spec references
- specs/02 §1.7 (AC-RP-1, AC-RP-7), §1.8 (AC-VC-8)
- specs/09 §1
- specs/07 §4

## Scope
Create:
- `tests/data/patterns/ranking.test.ts`: `recommend_pattern` through the in-memory client against `loadData('data')`, for the specs/09 §1 scores and for every trigger of every pattern.
- `tests/data/validate-performance.test.ts`: builds the AC-VC-8 snippet from the five pattern `exampleCode` values and times `validate()`. The snippet must parse without error: merge the five examples' imports into one import block, keep each example's component whole under a distinct name, and repeat whole components until it reaches about 20 KB. Never cut in the middle of code.

Out of scope:
- Pattern or validator changes.

## Acceptance criteria
- **AC-RP-7**: Against `data/`, the scores in `09` §1 hold. (Owned here, after the five patterns: specs/02.)
- **AC-VC-8**: A realistic snippet of about 20 KB that parses without error, built from the five pattern examples, validates in under 2000 ms in CI.
- Extends **AC-RP-1** (owned by FR-034): every trigger of every one of the five patterns ranks its pattern first against `data/` with all five loaded.

## Tests
- `tests/data/patterns/ranking.test.ts`: `AC-RP-7 <need> scores` (one `it` per specs/09 §1 case: D-01, D-02, D-03, D-04, D-09), `AC-RP-1 every trigger of every pattern ranks its pattern first against data/`
- `tests/data/validate-performance.test.ts`: `AC-VC-8 a 20 KB snippet from the five pattern examples validates in under 2000 ms`

## Depends on
FR-034, FR-035, FR-036, FR-037, FR-038, FR-039, FR-041, FR-042, FR-043, FR-044, FR-045

## Review
agent

## Visual changes
none

## Size
~120 changed lines.
