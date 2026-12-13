# FR-033: Pattern scoring and ranking

## Track
D

## Goal
Add the per-pattern term sets, scores, match reasons and ranking of specs/07 §4.

## Spec references
- specs/07 §2, §4.1 to §4.6
- specs/04 §5.4

## Scope
Create or change:
- `src/search/pattern-score.ts`: given the need, the patterns and their term sets, returns `{ pattern, score, matchReason }` items with score-0 patterns dropped, sorted by score descending, then id in code-point order (specs/07 §4.2 to §4.5).
- `src/data/indexes.ts`: add `patternTerms`, per pattern the triggers and the T, K and X sets of specs/07 §4.1, built once at load.

Out of scope:
- `limit`, `NO_MATCH` and the tool (FR-034).

## Acceptance criteria
- **AC-RP-5**: `matchReason` follows `07` §4.4 in the phrase and no-phrase forms.
- **FR-033-1**: Against the fixture patterns, every row of the specs/07 §4.6 table gives exactly its ids, order and scores (before `limit`), and `weather forecast` gives no items.
- **FR-033-2**: K excludes T, and X excludes T and K; the phrase bonus needs a whole-word match of a trigger in the normalized need (`sign in screen` matches the trigger `sign in`; `signing in` does not).
- **FR-033-3**: Equal scores are ordered by id in code-point order (`card` gives `fixture-data-table` before `fixture-sign-in`).

## Tests
- `tests/unit/search/pattern-score.test.ts`: `AC-RP-5 phrase form of matchReason`, `AC-RP-5 no-phrase form of matchReason`, `FR-033-1 <need>` (one `it` per specs/07 §4.6 row), `FR-033-2 phrase bonus needs whole words`, `FR-033-3 ties sort by id`
- `tests/unit/data/indexes.test.ts`: `FR-033-2 pattern term sets T, K and X`

## Depends on
FR-004, FR-014, FR-018

## Review
agent

## Visual changes
none

## Size
~220 changed lines.
