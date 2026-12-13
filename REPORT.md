# Report (2026-12-13)

## Merged
None yet.

## Provisional (waiting on Justin)
None.

## Blocked
- **FR-001** Package, TypeScript, lint and test tooling. The builder stopped before opening a PR, so there is no task PR yet. Reason: OQ-6. Holds up every other task (FR-002 to FR-064).

## Waiting for a local run
- FR-018 (CI workflow) and FR-019 (Dependabot, nightly, baseline workflows) write `.github/workflows/`, which the Claude app cannot push. Their dependencies are not met yet.
- FR-063 (first live LLM eval run) has a Runner section naming Justin. Its dependencies are not met yet.

## Open questions
- **OQ-6**: `@types/node` is missing from the pinned versions (specs/README.md) and from FR-001's dependency list, but FR-001's `src/version.ts`, `src/index.ts` and tests need Node types under `strict`. The builder recommends adding a pinned `@types/node` dev dependency through a `spec-change` PR. Side note: `@babel/types` 8.1.7 does not exist (latest 8.x is 8.1.6). The table allows "the matching 8.x release", so the builder pins 8.1.6.

## Gates repeatedly flagging
None yet. `integration` has no CI yet (FR-018).
