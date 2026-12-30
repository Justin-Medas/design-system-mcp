# FR-019: Dependabot, nightly and baseline update workflows

## Track
A

## Goal
Add `dependabot.yml`, `nightly.yml` and `update-baselines.yml`.

## Spec references
- specs/11 §2 (Dependabot), §4, §7
- specs/10 §6
- specs/12 ADR-15

## Scope
Create:
- `.github/dependabot.yml`: `npm` at `/` weekly with minor and patch updates grouped and majors of `@mui/*` ignored; `github-actions` weekly.
- `.github/workflows/nightly.yml` (specs/11 §4): `schedule` daily at 06:17 UTC and `workflow_dispatch`, on `integration`; runs `eval:llm -- --compare specs/baselines/llm-eval-baseline.json`, `mutate:all` (report only) and the full `npm audit`; uploads all reports. (The report-only command is FR-069's: the `--thresholds.break 0` first written here is not a Stryker option.) A step whose input does not exist yet follows the bootstrapping rule of specs/11 §3.
- `.github/workflows/update-baselines.yml`, exactly as specs/10 §6 item 3.
- `tests/unit/ci/other-workflows.test.ts`.

Out of scope:
- `ci.yml` (FR-018). The first real run of `update-baselines.yml` happens on FR-055's PR.

## Acceptance criteria
- **FR-019-1**: Every third-party action is pinned to a commit SHA; `nightly.yml` has cron `17 6 * * *` and `workflow_dispatch`; `update-baselines.yml` runs only on `pull_request` `labeled` for the `update-baselines` label, has job permissions `contents: write` and `pull-requests: write`, runs in `mcr.microsoft.com/playwright:v1.66.1-noble`, commits with the subject `chore(baselines): update <names>`, and removes the label; `dependabot.yml` has both ecosystems weekly and ignores `@mui/*` majors.

## Tests
- `tests/unit/ci/other-workflows.test.ts`: `FR-019-1 dependabot, nightly and update-baselines settings` (plain text checks)

## Depends on
FR-001

## Review
human

## Visual changes
none

## Size
~200 changed lines.
