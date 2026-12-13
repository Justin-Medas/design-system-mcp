# Report (2026-12-13)

## Merged
FR-001 to FR-011, FR-014 (#21, merged by Justin directly) and FR-015 (#23).

## Provisional (waiting on Justin)
None.

## Blocked
- **FR-012** validate_code result schema and code fixtures. The builder stopped before opening a PR. Reason: OQ-7. Holds up FR-013, FR-040, FR-041 to FR-046 and, through them, FR-035 to FR-039 and most of Track G.
- **FR-016** Server, registry and dispatcher. The builder stopped before opening a PR. Reason: OQ-8. Holds up FR-017, FR-030, FR-031, FR-032, FR-034, FR-041 and, through them, FR-056, FR-058, FR-059 and FR-064.

## Waiting for a local run
- **FR-018** (CI workflow and PR template) and **FR-019** (Dependabot, nightly and baseline workflows) are ready but write `.github/workflows/`, which the Claude app cannot push. FR-018 holds up the first task of every track B to H (FR-020 to FR-027, FR-030 to FR-033, FR-040, FR-047, FR-060, FR-061), so it is the most valuable task to run locally.
- **FR-063** (first live LLM eval run) has a Runner section naming Justin. Its dependencies are not met yet.

## Open questions
- **OQ-7** (FR-012): the deliberately bad code fixtures of specs/06 §12 fail lint and typecheck because ESLint and `tsconfig.json` cover `tests/fixtures/code/`. Options: (a) ignore `tests/fixtures/code/**` in ESLint and exclude it in tsconfig, with a spec note; (b) change the fixture extension; (c) another spec change.
- **OQ-8** (FR-016): SDK 1.32.2 validates `tools/call` params itself and answers non-object `arguments` with -32602 before the server's handler runs, so specs/04 §5.3 cannot be met as written. Options: (a) register through the base `Protocol` handler (relies on SDK internals); (b) accept -32602 and change specs/01 §3.2, specs/04 §5.3 and FR-016-3; (c) change the SDK version.

## Gates repeatedly flagging
None. `integration` has no CI yet (FR-018), so builders' local gate runs stand in.
