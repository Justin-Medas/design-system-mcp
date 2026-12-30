# FR-069: Fix: nightly mutation report

## Track
A

## Goal
Make the nightly `mutate:all` step run all of `src` and produce its report, whatever the score, without touching the 70% gate on pull requests.

## Spec references
- specs/11 §1, §4 (`nightly.yml`), §5

## Scope
This fixes FR-019 (#32): its nightly step runs `npm run mutate:all -- --thresholds.break 0`, and Stryker 10.1.1 stops with `error: unknown option '--thresholds.break'`. Every scheduled run has failed at that step, so there has never been a nightly mutation report. Two more faults sit behind that one: the step does not set `STRYKER=1`, and Stryker's default `disableTypeChecks` breaks the code fixture tests (specs/11 §5 explains both).

Create or change:
- `stryker.report.config.mjs`: exactly as specs/11 §5.
- `.github/workflows/nightly.yml`: the `mutate:all (report only)` step runs `npm run mutate:all -- stryker.report.config.mjs` with `STRYKER: "1"` in its `env`. The comment at the top of the file no longer names the old option.
- `tests/unit/tooling/stryker-config.test.ts` (create it, or add to it if FR-070 has landed): loads both config files with a dynamic `import()` of a URL built from `import.meta.url`, so neither needs a `.d.mts` file.
- `tests/unit/ci/other-workflows.test.ts`: the `FR-019-1` test drops its assertion on the old command, and a new test covers the step.

Out of scope:
- `stryker.config.mjs`, `scripts/mutate-changed.mjs`, `ci.yml` and the `mutate:all` script in `package.json`: this task changes none of them. (FR-070 adds `disableTypeChecks: false` to `stryker.config.mjs`.)
- `tests/fixtures/routing/FR-019.md`, a frozen copy that keeps the old text.
- Raising the scores that the report shows.

## Acceptance criteria
- **FR-069-1**: `stryker.report.config.mjs` has the same settings as `stryker.config.mjs` except `thresholds.break`, which is `null`. Its `disableTypeChecks` is `false`, whether or not FR-070 has set that in `stryker.config.mjs` yet. `stryker.config.mjs` still has `thresholds` `{ high: 85, low: 70, break: 70 }`.
- **FR-069-2**: In `nightly.yml`, the `mutate:all (report only)` step's `run` is exactly `npm run mutate:all -- stryker.report.config.mjs`, its `env` has `STRYKER: "1"`, it keeps `if: ${{ !cancelled() }}`, and it has no `continue-on-error`. The text `--thresholds` appears nowhere in the file.
- **FR-069-3**: The PR body shows the last lines and the exit code of these three commands, run locally on the PR branch with no `dist/` folder:
  1. `STRYKER=1 npm run mutate:all -- stryker.report.config.mjs --dryRunOnly` exits 0: the initial test run passes on all of `src`.
  2. `STRYKER=1 npm run mutate:all -- stryker.report.config.mjs --mutate src/registry.ts --testFiles tests/contract/list-components.memory.test.ts` exits 0 with a score below 70.
  3. The second command with `stryker.config.mjs` in place of `stryker.report.config.mjs` exits 1 with `under breaking threshold 70`.

## Tests
- `tests/unit/tooling/stryker-config.test.ts`: `FR-069-1 the report config is the gate config with break null and disableTypeChecks false`, `FR-069-1 the gate config keeps its 70% break threshold`
- `tests/unit/ci/other-workflows.test.ts`: `FR-069-2 nightly mutate:all step uses the report config with STRYKER=1`
- FR-069-3 is checked by the reviewer in the PR body. It has no Vitest test, because the unit tests run inside Stryker themselves.

## Depends on
FR-002, FR-019

## Review
human

## Visual changes
none

## Size
~70 changed lines (about 10 of source).
