# Report (2026-12-14)

## Merged
50 of 66 tasks: FR-001 to FR-027, FR-030 to FR-034, FR-040 to FR-052, FR-056, FR-061, FR-064, FR-065 and FR-066. This run merged FR-046 (#90), FR-056 (#92) and FR-064 (#93), each after one round of fixes.

## Provisional (waiting on Justin)
None.

## Blocked
No task PR is open. Each of these builders stopped before opening a PR, and the task waits for Justin's answer in PROGRESS.md:
- **FR-028** Generate and commit the snapshot. Reason: OQ-13 (the generator gives Autocomplete no props because `AutocompleteProps` has type parameters with no defaults). Holds up FR-029, FR-035 to FR-039, FR-055 and FR-057, and through them FR-058, FR-059 and FR-063.
- **FR-053** Transactions screen. Reason: OQ-14 (no source for the transaction Category). Holds up FR-055.
- **FR-054** Dashboard screen. Reason: OQ-15 (holdings have no day change; allocation is by ticker, not asset class). Holds up FR-055.
- **FR-060** LLM eval config, cases, prompts and scoring. Reason: OQ-16 (no prices for the LLM eval price table). Holds up FR-062, and through it FR-063.

## Waiting for a local run
- **FR-063** (first live LLM eval run) has a Runner section naming Justin. Its dependencies (FR-035 to FR-039, FR-062) are not met yet.

## Open questions
- **OQ-13** (FR-028): give generic props types explicit type arguments in specs/08 §3 and fix FR-021, or drop Autocomplete from the curated list.
- **OQ-14** (FR-053): where the Transactions screen's Category comes from.
- **OQ-15** (FR-054): per-holding day change and the allocation grouping.
- **OQ-16** (FR-060): the LLM eval price table.
- **OQ-17** (routing checkpoint): both groups get the `adjust` verdict because of needs-human tasks, not rounds (see below).

## Routing checkpoint
First checkpoint: 24 `routed` rows in the ledger (`npm run routing:report`):

| Group | Tasks | Avg rounds | Needs human | Verdict | Baseline tasks | Baseline avg rounds |
|---|---|---|---|---|---|---|
| Score 5 to 10 (Sonnet) | 6 | 1.83 | 2 | adjust | 4 | 2.50 |
| Score 1 to 4 (Haiku) | 18 | 2.00 | 4 | adjust | 17 | 1.82 |

Average rounds are within both thresholds (2.0 and 2.4). Each verdict is `adjust` only because the group has needs-human tasks: FR-065 and FR-022 on Sonnet, and FR-042, FR-045, FR-024 and FR-052 on Haiku.

## Records
`npm run retro:check` reports no gaps.

## Gates repeatedly flagging
None. Every merged task this run is test-only or docs-only, so `mutate:changed` had no changed source to mutate.
