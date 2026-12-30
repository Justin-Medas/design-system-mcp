# FR-068: Fix: palette paths may differ between modes

## Track
B

## Goal
Make integrity check I-6 accept a palette path that only one mode has, and describe `palette.text.icon` correctly, so that FR-028 can generate the snapshot (OQ-18).

## Spec references
- specs/05 §5, §6
- PROGRESS.md OQ-18 (Answered Questions)

## Scope
This fixes FR-014 (#21): its I-6 check requires the same paths in every group, but MUI 9.6.0's default theme has `palette.text.icon` in dark mode only.

Change:
- `src/data/load.ts`: I-6 skips the `palette` group and still compares the other five groups in both directions, with the same messages.
- `curation/token-usage.json`: a rule for `palette.text.icon` before the `palette.text.*` rule. That broader rule describes text copy, and nothing else would tell an engineer that light mode has no such token.
- `tests/unit/data/load.test.ts`: the I-6 test removes `palette.grey.400` from dark, which is now allowed, so it uses a `spacing` path instead.
- `tests/data/curation/token-usage.test.ts`.

Out of scope:
- The palette walk of specs/08 §5 (`scripts/snapshot/tokens.ts` is unchanged), the test fixtures, and the snapshot itself (FR-028).

## Acceptance criteria
- Extends **AC-DATA-2** (owned by FR-014) for I-6: a copy of the fixtures with `spacing(4)` removed from dark fails with file `tokens.json`, path `modes.dark.spacing` and message `I-6 "spacing(4)" is in light but not in dark`; with it removed from light, it fails with path `modes.light.spacing` and message `I-6 "spacing(4)" is in dark but not in light`.
- **FR-068-1**: A copy of the fixtures with a palette path removed from light loads without errors, and so does one with a palette path removed from dark.
- **FR-068-2**: Built from the real curation, `palette.text.icon` is a dark token and not a light one, and its usage is `Icon color on dark surfaces. Dark mode only: the light theme has no such token.`; `palette.text.primary` keeps the usage of the `palette.text.*` rule.

## Tests
- `tests/unit/data/load.test.ts`: `AC-DATA-2 I-6 fails naming the file and the group` (both directions), `FR-068-1 a palette path in only one mode loads`
- `tests/data/curation/token-usage.test.ts`: `FR-068-2 palette.text.icon is dark only and says so`

## Depends on
FR-014, FR-023, FR-070

## Review
agent

## Visual changes
none

## Size
~60 changed lines (about 5 of source).
