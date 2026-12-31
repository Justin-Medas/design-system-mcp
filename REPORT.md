# Report (2026-12-31)

## Merged
64 of 71 tasks. Every task except FR-035 to FR-039 (provisional), FR-055 (blocked) and FR-063 (local run). This run merged three tasks, all test-only:
- FR-057 (#129): approved in round 2.
- FR-058 (#130): approved in round 2. The fix rewrote the PR body's Break checks table.
- FR-059 (#131): approved in round 1. CI failed twice on timeouts in tests the PR did not touch (see Gates).

## Provisional (waiting on Justin)
FR-035 (#114), FR-036 (#115), FR-037 (#117), FR-038 (#118) and FR-039 (#119) are the five financial patterns. Each waits for `/approve` or `/reject <reason>` on its PR (Human Review Queue in PROGRESS.md).

## Blocked
- **FR-055** Visual and accessibility tests, first baselines and screen validation ([#128](https://github.com/Justin-Medas/design-system-mcp/pull/128), `needs-human`). The `visual` job fails only because the six baselines do not exist yet. The `update-baselines` workflow that should write them fails, for two reasons:
  - Its job runs in the Playwright container, where `run:` steps use `sh`. The name check step uses bash syntax (`<<<` and arrays), so it stops with `Syntax error: redirection unexpected`.
  - The label-removal step needs `gh`, which the container does not have (exit 127).

  The fix is in `.github/workflows/update-baselines.yml`, which the loop may not change from Actions. Once it is fixed, add `update-baselines` again and push an empty commit to start CI. No other task depends on FR-055.

## Waiting for a local run
- **FR-063** (first live LLM eval run and baseline) has a Runner section naming Justin. Its dependencies are met: FR-071 is merged, and FR-035 to FR-039 are provisional.

## Open questions
- **OQ-17** (first routing checkpoint): both groups get `adjust`, only because of needs-human tasks.
- **OQ-22** (second routing checkpoint, below): the same result with 44 rows.

## Routing checkpoint
Due: the ledger has 44 `routed` rows, and the last checkpoint was at 24. `npm run routing:report`:

| Group | Tasks | Avg rounds | Needs human | Verdict | Baseline tasks | Baseline avg rounds |
|---|---|---|---|---|---|---|
| Score 5 to 10 (Sonnet) | 13 | 1.85 | 4 | adjust | 4 | 2.50 |
| Score 1 to 4 (Haiku) | 30 | 1.87 | 4 | adjust | 17 | 1.82 |

The `adjust` verdict is recorded as OQ-22 in PROGRESS.md. The next checkpoint is at 54 rows.

## Records
`npm run retro:check` reports no gaps.

## Gates repeatedly flagging
- **Timeouts:** `tests/unit/evals/run.test.ts` "FR-062-1 record-baseline output" and `tests/unit/evals/builder.test.ts` "AC-EVAL-2 hard fail typecheck when only a comment says export default" both run the typecheck sandbox. They timed out at Vitest's default 5000 ms in two of four CI runs on #131 (`quality`, then `node-24`). The same commits passed on a re-run. Raising their timeout, or giving sandbox tests a per-test budget, belongs in a fix task. The loop did not change them.
- **Mutation scope:** `mutate:changed` mutates only `src/`. All three tasks merged this run changed only tests, so no mutation score was measured, which is expected for test-only work. The earlier question about `scripts/` being outside mutation scope still stands.
