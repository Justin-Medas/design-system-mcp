# FR-062: LLM eval judge and report

## Track
G

## Goal
Add the judge and the pure report helpers (result types, Markdown report, cost estimate) that the eval runner (FR-071) uses.

## Spec references
- specs/03 §3.5, §3.6, §3.7
- specs/12 OQ-2

## Scope
Create or change:
- `evals/llm/judge.ts`: `messages.parse` with `zodOutputFormat(JudgeResult)` (specs/03 §3.5), run `runs` times, with the user message parts in the specs/03 §3.5 order; a run with no usable result is retried once, then the case is `inconclusive`.
- `evals/llm/report.ts`: the result file types of specs/03 §3.7, the token totals and the estimated cost, and a pure function that builds the Markdown table (case scores, run score, baseline, difference, token and cost totals). No file, process or network access.
- `tests/unit/evals/judge.test.ts` and `tests/unit/evals/report.test.ts`, with stub clients.
- Continues the branch `task/FR-062-llm-eval-judge-and-runner` (commit eca0125, OQ-20): keep `judge.ts` and its tests, move the result types, cost and report helpers from `run.ts` into `report.ts`, and take `evals/llm/run.ts`, `tests/unit/evals/run.test.ts` and the `eval:llm` script (with its `package-json` test line) off the branch. FR-071 builds them from that commit.

Out of scope:
- `evals/llm/run.ts`, the result files on disk, `--compare`, `--record-baseline`, exit codes and the `eval:llm` script (FR-071).
- Running the live eval and recording the baseline (FR-063).

## Acceptance criteria
- Extends **AC-EVAL-2** (owned by FR-060): the judge message order and the judge retry of specs/03 §3.5, with stub clients. (The result file shape is in FR-071.)
- **FR-062-2**: The Markdown report lists each case score, the run score, the baseline and the difference, plus total input, output and cache tokens and the estimated cost, which reads `Estimated cost: not measured` while any price the run used is `null` (specs/03 §3.7).

## Tests
- `tests/unit/evals/judge.test.ts`: `AC-EVAL-2 judge message order and parsed result`, `AC-EVAL-2 an unusable judge run is retried once, then the case is inconclusive` (refusal, cut-off reply and schema mismatch)
- `tests/unit/evals/report.test.ts`: `FR-062-2 Markdown report`

## Depends on
FR-060, FR-061

## Review
agent

## Visual changes
none

## Size
~250 changed lines of source (`judge.ts` about 130, `report.ts` about 120), about 400 with tests.
