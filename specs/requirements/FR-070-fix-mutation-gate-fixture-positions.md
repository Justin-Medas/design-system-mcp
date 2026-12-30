# FR-070: Fix: mutation gate fails on the code fixture positions

## Track
A

## Goal
Stop Stryker from adding a line to the files it copies, so that the mutation gate can run on source files the code fixture tests load.

## Spec references
- specs/11 §5

## Scope
This fixes FR-002 (#16). Stryker's default `disableTypeChecks` adds a `// @ts-nocheck` line to the top of the files it copies. That moves every position in `tests/fixtures/code/known-bad.tsx` down by one, so the AC-VC-1 test of FR-046 (#90) fails in Stryker's initial test run and `mutate:changed` exits 1 before it tests any mutant. It affects every PR that changes a `src/` file the test loads. FR-068 (`src/data/load.ts`) is the first.

Create or change:
- `stryker.config.mjs`: add `disableTypeChecks: false`, exactly as specs/11 §5. Nothing else in it changes.
- `tests/unit/tooling/stryker-config.test.ts`: create it, or add to it if FR-069 has landed. Load the config with a dynamic `import()` of a URL built from `import.meta.url`, so that it needs no `.d.mts` file.

Out of scope:
- The thresholds, the `mutate` patterns, `scripts/mutate-changed.mjs`, the CI workflow, and the fixtures and their tests.

## Acceptance criteria
- **FR-070-1**: `stryker.config.mjs` has `disableTypeChecks` `false`, and still has `thresholds` `{ high: 85, low: 70, break: 70 }` and `mutate` `['src/**/*.ts', '!src/index.ts']`.
- **FR-070-2**: The PR body shows the last lines and the exit code of `STRYKER=1 npx stryker run --mutate src/data/load.ts --dryRunOnly`, run on `integration` (exits 1, naming the AC-VC-1 `known-bad.tsx` test) and on the PR branch (exits 0).

## Tests
- `tests/unit/tooling/stryker-config.test.ts`: `FR-070-1 the gate config leaves copied files unchanged and keeps its threshold and scope`
- FR-070-2 is checked by the reviewer in the PR body. It has no Vitest test, because the unit tests run inside Stryker themselves. This PR changes no `src/` file, so its own `mutation` job skips.

## Depends on
FR-002

## Review
agent

## Visual changes
none

## Size
~25 changed lines (1 of source).
