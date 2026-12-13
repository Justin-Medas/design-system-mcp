# FR-062: LLM eval judge and runner

## Track
G

## Goal
Add the judge, the eval runner with its result files, report and baseline flags, and the `eval:llm` script.

## Spec references
- specs/03 §3.2, §3.5, §3.6, §3.7, §4, §5
- specs/11 §1 (`eval:llm`), §3 (`evals-llm` job)
- specs/12 OQ-2

## Scope
Create or change:
- `evals/llm/judge.ts`: `messages.parse` with `zodOutputFormat(JudgeResult)` (specs/03 §3.5), run `runs` times, with the user message parts in the specs/03 §3.5 order.
- `evals/llm/run.ts`: for each case, build (FR-061), check, judge and score (FR-060) with the configured concurrency; write `evals/llm/results/<UTC timestamp>.json` and `latest.json` with the fields of specs/03 §3.7; print the Markdown table and the token and cost totals; `--compare <file>` and `--record-baseline` (writes the specs/03 §5 baseline shape); exit codes 0, 1 and 2.
- npm script `eval:llm` with the exact command of specs/11 §1.
- `tests/unit/evals/judge.test.ts` and `tests/unit/evals/run.test.ts`, with stub clients.
- Note: once `evals/llm/run.ts` exists, the `evals-llm` CI job is enforced (specs/11 §3) and runs a paid live eval on PRs that touch `src/`, `data/` and the other listed paths. That is why this task waits for every tool, the whole validator and the snapshot (PQ-16).

Out of scope:
- Running the live eval and recording the baseline (FR-063).

## Acceptance criteria
- Extends **AC-EVAL-2** (owned by FR-060): the result file shape of specs/03 §3.7 and the judge message order, with stub clients.
- **FR-062-1**: `--record-baseline` writes the specs/03 §5 baseline shape with the run's date, git SHA, models, efforts, `runs`, case scores and average.
- **FR-062-2**: The Markdown report lists each case score, the run score, the baseline and the difference, plus total input, output and cache tokens and the estimated cost.

## Tests
- `tests/unit/evals/judge.test.ts`: `AC-EVAL-2 judge message order and parsed result`
- `tests/unit/evals/run.test.ts`: `AC-EVAL-2 result file shape`, `FR-062-1 record-baseline output`, `FR-062-2 Markdown report`

## Depends on
FR-028, FR-030, FR-031, FR-032, FR-034, FR-041, FR-042, FR-043, FR-044, FR-045, FR-060, FR-061

## Review
agent

## Visual changes
none

## Size
~300 changed lines.
