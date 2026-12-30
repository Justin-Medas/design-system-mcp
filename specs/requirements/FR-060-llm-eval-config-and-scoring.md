# FR-060: LLM eval config, cases, prompts and scoring

## Track
G

## Goal
Add the LLM eval configuration, cases, prompts, rubric and the scoring and baseline-comparison math.

## Spec references
- specs/03 §3.1, §3.2, §3.5 (judge prompt), §3.6, §3.7 (price table), §3.8, §3.9, §5
- specs/12 ADR-12, ADR-13

## Scope
Create:
- `evals/llm/config.json`: the settings of specs/03 §3.2, plus the `prices` table of specs/03 §3.7 with every price `null` (OQ-16).
- `evals/llm/cases.json`: J-01 to J-05 as `{ id, prompt, requirements }` (specs/03 §3.1).
- `evals/llm/prompts/builder-system.md` (the exact text of specs/03 §3.8), `evals/llm/prompts/judge-system.md` (the exact text of specs/03 §3.5) and `evals/llm/rubric.md` (the exact text of specs/03 §3.6).
- `evals/llm/score.ts`: case score (the median of the judge runs per criterion, then the mean of the five medians; an even number of runs takes the mean of the two middle scores), run score (the mean of the case scores, with hard-failed cases as 0), unrounded scores with a two-decimal format for the report, and the baseline comparison of specs/03 §5 (fail on any hard fail; fail below `average - 0.3`, with the 1e-9 tolerance; fail with the re-record message when models or efforts differ; with no baseline, fail only on hard fails; exit code 2 with `inconclusive: no usable model answer after a retry` when any case is inconclusive).
- `tests/unit/evals/score.test.ts` and `tests/unit/evals/files.test.ts`.

Out of scope:
- The build loop (FR-061), the judge and the runner (FR-062).

## Acceptance criteria
- **AC-EVAL-2**: Harness unit tests with a stub client cover `03` §3.9. (This task covers the median and mean math and the baseline comparison; FR-061 and FR-062 extend it.)
- **FR-060-1**: `builder-system.md`, `judge-system.md` and `rubric.md` equal the texts of specs/03 §3.8, §3.5 and §3.6 exactly; `cases.json` has J-01 to J-05 with the prompts and requirements of specs/03 §3.1; `config.json` has the models, efforts, `runs`, `maxTurns`, `maxTokens` and `concurrency` of specs/03 §3.2, and a `prices` entry for each of its two models with `input`, `output`, `cacheRead` and `cacheWrite` all `null` (specs/03 §3.7).
- **FR-060-2**: Against a baseline average of 4.2, a run score of 3.9 passes and 3.88 fails. Scores of 2, 3, 4 and 5 have the median 3.5.

## Tests
- `tests/unit/evals/score.test.ts`: `AC-EVAL-2 case score is the mean of per-criterion medians`, `AC-EVAL-2 run score counts hard-failed cases as 0`, `AC-EVAL-2 compare fails on any hard fail`, `AC-EVAL-2 compare fails below the baseline average minus 0.3 and passes at it`, `AC-EVAL-2 compare fails when models or efforts differ from the baseline`, `AC-EVAL-2 compare without a baseline fails only on hard fails`, `AC-EVAL-2 an inconclusive case exits 2 with the inconclusive message`, `FR-060-2 a score exactly at the limit passes`, `FR-060-2 median of an even number of runs`
- `tests/unit/evals/files.test.ts`: `FR-060-1 prompts, rubric, cases and config match specs/03`

## Depends on
FR-001, FR-018

## Review
agent

## Visual changes
none

## Size
~350 changed lines (about 90 of them prompt and rubric text).
