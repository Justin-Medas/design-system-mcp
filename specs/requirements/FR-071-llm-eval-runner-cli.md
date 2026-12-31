# FR-071: LLM eval runner and CLI

## Track
G

## Goal
Add the eval runner with its result files, `--compare` and `--record-baseline` flags and exit codes, and the `eval:llm` script.

## Spec references
- specs/03 §3.2, §3.7, §4, §5
- specs/11 §1 (`eval:llm`), §3 (`evals-llm` job)

## Scope
Create or change:
- `evals/llm/run.ts`: for each case, build (FR-061), check, judge (FR-062) and score (FR-060) with the configured concurrency; write `evals/llm/results/<UTC timestamp>.json` and `latest.json` with the fields of specs/03 §3.7; print the Markdown table and the token and cost totals with FR-062's `report.ts`; `--compare <file>` and `--record-baseline` (writes the specs/03 §5 baseline shape); exit codes 0, 1 and 2.
- npm script `eval:llm` with the exact command of specs/11 §1.
- `tests/unit/evals/run.test.ts`, with stub clients.
- Split from FR-062 (OQ-20). Start a new branch `task/FR-071-llm-eval-runner-cli` from the latest `integration` after FR-062 merges; the builder may reuse `evals/llm/run.ts` and `tests/unit/evals/run.test.ts` from commit eca0125 on `task/FR-062-llm-eval-judge-and-runner`, importing the report helpers from `report.ts` instead of defining them.
- Note: the `evals-llm` CI job stays in bootstrapping mode until `specs/baselines/llm-eval-baseline.json` exists (specs/11 §3), so this task's PR runs no paid eval.

Out of scope:
- The judge and the report helpers (FR-062).
- Running the live eval and recording the baseline (FR-063).

## Acceptance criteria
- Extends **AC-EVAL-2** (owned by FR-060): the result file shape of specs/03 §3.7, with stub clients.
- **FR-062-1** (moved from FR-062 with its ID, OQ-20): `--record-baseline` writes the specs/03 §5 baseline shape with the run's date, git SHA, models, efforts, `runs`, case scores and average.

## Tests
- `tests/unit/evals/run.test.ts`: `AC-EVAL-2 result file shape`, `FR-062-1 record-baseline output`

## Depends on
FR-062

## Review
agent

## Visual changes
none

## Size
~320 changed lines of source (`run.ts` about 320, `package.json` 1), about 700 with tests. The rest of `run.ts` is one CLI module; splitting it further would cut the runner from its result file writing.
