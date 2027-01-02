# FR-063: First live LLM eval run and baseline

## Track
G

## Goal
Run the full LLM eval suite once with all five patterns present and record the baseline in `specs/baselines/llm-eval-baseline.json`.

## Spec references
- specs/03 §3.7, §5
- specs/12 ADR-12, OQ-2, OQ-5

## Scope
- Run `npm run eval:llm -- --record-baseline` on the latest `integration`, with all five patterns merged or provisional, until a run has zero hard fails (specs/03 §5).
- Commit only `specs/baselines/llm-eval-baseline.json` and FR-063's PROGRESS.md entry, in a PR labeled `spec-change` that Justin merges. The PR body has the result table and the run's token totals and estimated cost, so Justin can decide OQ-2. The cost reads `not measured` unless the prices were added to specs/03 §3.7 before the run (OQ-16).
- Justin runs the paid eval on his machine and opens the PR (specs/03 §5). The PROGRESS.md entry sets FR-063 to `merged` with a Log entry.

Out of scope:
- Any code, prompt, config or case change.

## Acceptance criteria
- **AC-EVAL-3**: A live run writes the result file of `03` §3.7 and passes `--compare` against the recorded baseline.

## Tests
- AC-EVAL-3: no test file. The `evals-llm` CI job on this PR runs `eval:llm -- --compare specs/baselines/llm-eval-baseline.json` and must pass; the PR links that run and the uploaded result file.

## Runner
Justin (local, paid run). The agent loop never builds this task.

## Depends on
FR-035, FR-036, FR-037, FR-038, FR-039, FR-071, FR-072, FR-073

## Review
human

## Visual changes
none

## Size
~15 changed lines (one JSON file).
