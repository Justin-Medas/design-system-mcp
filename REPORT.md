# Report (2026-12-15)

## Merged
53 of 67 tasks: FR-001 to FR-027, FR-030 to FR-034, FR-040 to FR-054, FR-056, FR-061, FR-064 to FR-067. This run merged FR-067 (#96), FR-053 (#98) and FR-054 (#99), each after one round of fixes. FR-054 also had one CI failure.

## Provisional (waiting on Justin)
None.

## Blocked
No task PR is open. Each of these builders stopped before opening a PR, and the task waits for Justin's answer in PROGRESS.md:
- **FR-028** Generate and commit the snapshot. Reason: OQ-18. With FR-067 merged, `npm run snapshot` now gets past Autocomplete but fails integrity rule I-6, because only MUI 9.6.0's dark palette has `palette.text.icon`. Holds up FR-029, FR-035 to FR-039, FR-055 and FR-057, and through them FR-058, FR-059 and FR-063.
- **FR-060** LLM eval config, cases, prompts and scoring. Reason: OQ-19. specs/03 §3.5 gives no text for `judge-system.md`, and §3.6 has rubric anchors only for scores 5, 3 and 1. Holds up FR-062, and through it FR-063.

## Waiting for a local run
- **FR-063** (first live LLM eval run) has a Runner section naming Justin. Its dependencies (FR-035 to FR-039, FR-062) are not met yet.

## Open questions
- **OQ-17** (routing checkpoint): both groups get the `adjust` verdict because of needs-human tasks, not rounds.
- **OQ-18** (FR-028): skip `palette.text.icon` in specs/08 §5, relax I-6, or give light a value.
- **OQ-19** (FR-060): the judge system prompt text and rubric anchors for levels 4 and 2, plus two scoring defaults to confirm.

## Routing checkpoint
None due: the ledger has 28 `routed` rows, and the last checkpoint was at 24 (the next is at 34).

## Records
`npm run retro:check` reports no gaps.

## Gates repeatedly flagging
- `mutate:changed` mutates only `src/`. This run's changes were all in `scripts/snapshot/` and `example-app/`, so no mutation score was measured for any of them. The FR-020 to FR-027 generator code had the same gap. Whether `scripts/` should be in mutation scope is Justin's decision. It is a gate-scope question, so the loop does not change it.
