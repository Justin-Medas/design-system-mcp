# FR-002: Mutation testing and baseline guard scripts

## Track
A

## Goal
Add the Stryker config, the changed-files mutation script and the screenshot baseline guard, with their selection logic unit-tested.

## Spec references
- specs/11 §1, §5
- specs/10 §6 (last paragraph)
- specs/02 §1.12

## Scope
Create or change:
- `stryker.config.mjs`, exactly as specs/11 §5.
- `vitest.config.ts`: with `STRYKER=1`, include only the `unit` project and `tests/contract/**/*.memory.test.ts` (specs/11 §5).
- `scripts/mutate-changed.mjs`: specs/11 §5 steps 1 to 4, with the file selection as an exported pure function.
- `scripts/check-baseline-guard.mjs`: exported pure checks over the PR's commits (subject and changed files) and the PR body's `Visual-Changes:` line, for the three rules of specs/10 §6; a CLI that reads the commits of `<base>...HEAD` (`--base`, default `origin/integration`) and the body from env `PR_BODY`, prints each violation and exits 1 on any.
- npm scripts `mutate:changed`, `mutate:all` and `guard:baselines` with the exact commands of specs/11 §1.

Out of scope:
- CI workflows (FR-018, FR-019).

## Acceptance criteria
- **AC-CI-2**: `mutate-changed`'s file selection is unit-tested: added and modified `src/**/*.ts` kept, `src/index.ts`, deleted files, tests and non-TS files dropped.
- **AC-CI-3**: The baseline guard is unit-tested for each rule in `10` §6, allowed and rejected.
- **FR-002-1**: With `STRYKER=1`, the Vitest config includes only the `unit` project and `tests/contract/**/*.memory.test.ts`; without it, all four projects.
- **FR-002-2**: With no changed source files, `mutate-changed` prints `No changed source files; mutation testing skipped.` and exits 0 without running Stryker; otherwise it runs `stryker run --mutate <files joined by ",">` and exits with Stryker's exit code.
- **FR-002-3**: The guard takes screenshot names from changed files under `example-app/tests/__screenshots__/` (file name without extension) and reads `Visual-Changes: none` and comma-separated names with surrounding spaces.

## Tests
- `tests/unit/scripts/mutate-changed.test.ts`: `AC-CI-2 keeps added and modified src TypeScript files`, `AC-CI-2 drops src/index.ts, deleted files, tests and non-TypeScript files`, `FR-002-2 skips with the exact message when nothing changed`, `FR-002-2 passes the selected files to stryker and returns its exit code`
- `tests/unit/scripts/check-baseline-guard.test.ts`: `AC-CI-3 allows a PR that changes no screenshots`, `AC-CI-3 allows a chore(baselines) commit that touches only declared screenshots`, `AC-CI-3 rejects a screenshot change in a commit without the chore(baselines): subject`, `AC-CI-3 rejects a chore(baselines) commit that also touches other files`, `AC-CI-3 rejects a changed screenshot not named in Visual-Changes`, `FR-002-3 parses Visual-Changes lines and screenshot names`
- `tests/unit/tooling/vitest-config.test.ts`: `FR-002-1 STRYKER=1 limits the run to unit and memory contract tests`

## Depends on
FR-001

## Review
agent

## Visual changes
none

## Size
~300 changed lines.
