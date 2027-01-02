# Report (2027-01-02)

## Merged
68 of 73 tasks. The rest: FR-035, FR-037, FR-072 and FR-073 are provisional, and FR-063 waits for a local run. This run:
- FR-072 (#143): the fix task for FR-035's rejection. It was approved in review round 1 and merged as provisional.
- FR-073 (#144): the fix task for FR-037's rejection, including OQ-23 (c), the `Estimated total: —` line. It was approved in review round 2 and merged as provisional. Round 1 asked for exact helperText assertions and a complete Break checks table.

## Provisional (waiting on Justin)
- [#143](https://github.com/Justin-Medas/design-system-mcp/pull/143) FR-072: the `login` pattern clears `signedIn` on every submit that does not sign in. Comment /approve or /reject.
- [#144](https://github.com/Justin-Medas/design-system-mcp/pull/144) FR-073: the `trade-entry` pattern rejects a symbol with no quote ("Enter a known symbol"). Comment /approve or /reject.
- FR-035 (#114) and FR-037 (#117) stay `provisional` in PROGRESS.md and are still `draft`. They were rejected, and FR-072 and FR-073 are their fixes. Approving the fixes does not by itself set the patterns to `approved`: to approve the fixed patterns, comment /approve on #114 and #117 as well.

## Blocked
None.

## Waiting for a local run
- **FR-063** (first live LLM eval run and baseline) has a Runner section naming Justin. All its dependencies are now met (FR-035, FR-037, FR-072 and FR-073 are provisional).

## Open questions
None.

## Routing checkpoint
Not due: the ledger has 47 `routed` rows, and the next checkpoint is at 54.

## Records
`npm run retro:check` reports no gaps.

## Gates repeatedly flagging
None. Every CI run in this run passed. `mutate:changed` skipped both PRs because they change only `data/` and `tests/`; the reviewer's break checks covered the changed `exampleCode` instead.
