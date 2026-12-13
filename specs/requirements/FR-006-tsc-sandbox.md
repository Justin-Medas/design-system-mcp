# FR-006: TypeScript sandbox helper

## Track
A

## Goal
Add the test helper that typechecks TSX files in a repo-local sandbox and returns diagnostics per file.

## Spec references
- specs/04 §9 (last paragraph)
- specs/03 §3.4 item 2

## Scope
Create:
- `tests/helpers/tsc-sandbox.ts`: writes the given files into a new `.cache/tsc-sandbox/<run>/` folder with a tsconfig whose compiler options equal `evals/llm/sandbox/tsconfig.json`, runs `tsc --noEmit -p`, returns diagnostics grouped by file (file, line, column, message), and removes the run folder.
- `evals/llm/sandbox/tsconfig.json`: `strict`, `jsx: react-jsx`, `moduleResolution: bundler`, `noEmit` (specs/03 §3.4 item 2), plus the `module` setting that `bundler` resolution requires.

Out of scope:
- The tests that use it: AC-DATA-4 (FR-008 and the tasks that extend it), AC-GEN-2 (FR-029), the LLM harness (FR-061).

## Acceptance criteria
- **FR-006-1**: A valid TSX module that imports from `@mui/material` and `@mui/icons-material/<Icon>` and default-exports a component gets zero diagnostics.
- **FR-006-2**: In one run with a valid file and a file containing `<Button variant="big" />`, the second file gets at least one diagnostic with line, column and message, and the first gets none.
- **FR-006-3**: Each call uses its own run folder under `.cache/tsc-sandbox/`, which no longer exists after the call; the sandbox compiler options equal those in `evals/llm/sandbox/tsconfig.json`.

## Tests
- `tests/data/tsc-sandbox.test.ts`: `FR-006-1 valid MUI module has no diagnostics`, `FR-006-2 diagnostics are attributed to the failing file only`, `FR-006-3 run folders are unique and removed, options match the sandbox tsconfig`

## Depends on
FR-001

## Review
agent

## Visual changes
none

## Size
~150 changed lines.
