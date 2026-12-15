# FR-060: LLM eval config, cases, prompts and scoring

## Track
G

## Goal
Add the LLM eval configuration, cases, prompts, rubric and the scoring and baseline-comparison math.

## Spec references
- specs/03 §3.1, §3.2, §3.6, §3.7 (price table), §3.8, §3.9, §5
- specs/12 ADR-12, ADR-13

## Scope
Create:
- `evals/llm/config.json`: the settings of specs/03 §3.2, plus the `prices` table of specs/03 §3.7 with every price `null` (OQ-16).
- `evals/llm/cases.json`: J-01 to J-05 as `{ id, prompt, requirements }` (specs/03 §3.1).
- `evals/llm/prompts/builder-system.md` (the exact text of specs/03 §3.8), `evals/llm/prompts/judge-system.md`, and `evals/llm/rubric.md` (the specs/03 §3.6 anchors in full).
- `evals/llm/score.ts`: case score (the median of the judge runs per criterion, then the mean of the five medians), run score (the mean of the case scores, with hard-failed cases as 0), two-decimal reporting, and the baseline comparison of specs/03 §5 (fail on any hard fail; fail below `average - 0.3`; fail with the re-record message when models or efforts differ; with no baseline, fail only on hard fails; exit code 2 with `inconclusive: model refused twice` when any case is inconclusive).
- `tests/unit/evals/score.test.ts` and `tests/unit/evals/files.test.ts`.

Out of scope:
- The build loop (FR-061), the judge and the runner (FR-062).

## Acceptance criteria
- **AC-EVAL-2**: Harness unit tests with a stub client cover `03` §3.9. (This task covers the median and mean math and the baseline comparison; FR-061 and FR-062 extend it.)
- **FR-060-1**: `builder-system.md` equals the specs/03 §3.8 text exactly; `cases.json` has J-01 to J-05 with the prompts and requirements of specs/03 §3.1; `config.json` has the models, efforts, `runs`, `maxTurns`, `maxTokens` and `concurrency` of specs/03 §3.2, and a `prices` entry for each of its two models with `input`, `output`, `cacheRead` and `cacheWrite` all `null` (specs/03 §3.7).

## Tests
- `tests/unit/evals/score.test.ts`: `AC-EVAL-2 case score is the mean of per-criterion medians`, `AC-EVAL-2 run score counts hard-failed cases as 0`, `AC-EVAL-2 compare fails on any hard fail`, `AC-EVAL-2 compare fails below the baseline average minus 0.3 and passes at it`, `AC-EVAL-2 compare fails when models or efforts differ from the baseline`, `AC-EVAL-2 compare without a baseline fails only on hard fails`, `AC-EVAL-2 an inconclusive case exits 2 with the inconclusive message`
- `tests/unit/evals/files.test.ts`: `FR-060-1 builder prompt, cases and config match specs/03`

## Depends on
FR-001, FR-018

## Review
agent

## Visual changes
none

## Size
~280 changed lines.
