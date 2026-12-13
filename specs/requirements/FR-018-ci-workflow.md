# FR-018: CI workflow and pull request template

## Track
A

## Goal
Add `ci.yml` with every job of specs/11 §3, and the pull request template of specs/11 §9.

## Spec references
- specs/11 §1, §3, §9
- specs/02 §1.12, §2
- specs/12 ADR-16, ADR-17, ADR-20

## Scope
Create:
- `.github/workflows/ci.yml`: the triggers, top-level permissions, concurrency, actions pinned to commit SHAs and Node from `.nvmrc` with npm caching of specs/11 §3, and the jobs `quality`, `node-24`, `mutation`, `visual`, `baseline-guard`, `security` and `evals-llm` with their steps and fail conditions. This includes the bootstrapping rule (no `data/components.json`: `snapshot:check` prints a notice and passes; no `example-app/package.json`: `visual` does the same; no `evals/llm/run.ts`: `evals-llm` does the same) and the path filtering inside `evals-llm` (never `on.paths`).
- `.github/pull_request_template.md` (specs/11 §9).
- npm script `audit:prod` with the exact command of specs/11 §1.

Out of scope:
- Dependabot, `nightly.yml` and `update-baselines.yml` (FR-019).
- `claude.yml`, which is written during setup (specs/11 §4).
- Rulesets and required checks, which are Justin's setup steps (specs/11 §6).

## Acceptance criteria
- **AC-CI-1**: The CI task's PR links one failing run per gate in §2 on a deliberate violation, then a passing run, for each gate whose input exists at that point; it lists the bootstrapped gates, and the task that first gives each one its input links that gate's first enforced run.
- **FR-018-1**: Every job of specs/11 §3 exists with its trigger scope; no workflow uses `on.paths`; every third-party `uses:` is pinned to a 40-character commit SHA; the top-level permissions are `contents: read`.

## Tests
- AC-CI-1: no test file. The PR body links, for each gate, a failing run on a deliberate violation and the passing run after it (specs/02 §1.12).
- `tests/unit/ci/ci-workflow.test.ts`: `FR-018-1 jobs, triggers, permissions and SHA-pinned actions` (plain text checks; there is no YAML library in the pinned versions).

## Depends on
FR-002, FR-005

## Review
human

## Visual changes
none

## Size
~260 changed lines.
