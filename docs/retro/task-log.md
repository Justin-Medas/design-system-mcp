# Task log

One row per merged task, written by the orchestrator in the task's own PR (specs/11 §12). Backfilled rows come from GitHub (PR comments, timestamps, workflow runs) as of 2026-12-13 and are marked in the Source column of the Routing Ledger in PROGRESS.md.

Columns:
- **Builder / Reviewer**: the model that built and reviewed.
- **Rounds**: reviewer runs up to and including APPROVE.
- **CI failed runs**: failed `ci.yml` runs on the task branch. Includes deliberate-violation runs (FR-018 and FR-019 push them as AC-CI-1 evidence), so read it with the rework notes.
- **Escalated**: `needs-human` label or `/reject` on the PR.
- **Minutes**: PR created to merged.
- **Planned / Actual lines**: Size from the requirement file; additions plus deletions on the PR (lockfiles and generated files count).
- **Loop run**: GitHub Actions run id of `claude.yml` that was running when the PR merged, or `local` when none was.
- **Cost**: `run` when the Loop run's summary has a Run metrics block (specs/11 §12.3): that cost covers every task the run built, not one task. `not measured` otherwise. Never an estimate. Every backfilled row is `not measured`: the runs before the Run metrics step merged kept no cost figure.

| ID | PR | Builder | Reviewer | Rounds | CI failed runs | Escalated | Minutes | Planned lines | Actual lines | Loop run | Cost |
|----|----|---------|----------|--------|----------------|-----------|---------|---------------|--------------|----------|------|
| FR-001 | #9 | sonnet | opus | 1 | 0 | no | 1 | 300 | 8173 | 49064607497 | not measured |
| FR-002 | #16 | haiku | opus | 2 | 0 | no | 3 | 300 | 356 | 49068916203 | not measured |
| FR-003 | #17 | haiku | opus | 2 | 0 | no | 2 | 200 | 203 | 49068916203 | not measured |
| FR-004 | #13 | haiku | opus | 2 | 0 | no | 5 | 220 | 186 | 49068916203 | not measured |
| FR-005 | #10 | sonnet | opus | 2 | 0 | no | 2 | 300 | 1259 | 49064607497 | not measured |
| FR-006 | #11 | sonnet | opus | 2 | 0 | no | 3 | 150 | 190 | 49064607497 | not measured |
| FR-007 | #14 | haiku | opus | 2 | 0 | no | 4 | 220 | 239 | 49068916203 | not measured |
| FR-008 | #18 | haiku | opus | 2 | 0 | no | 3 | 260 | 332 | 49068916203 | not measured |
| FR-009 | #19 | haiku | opus | 2 | 0 | no | 3 | 180 | 216 | 49068916203 | not measured |
| FR-010 | #15 | haiku | opus | 1 | 0 | no | 1 | 160 | 179 | 49068916203 | not measured |
| FR-011 | #20 | haiku | opus | 2 | 0 | no | 3 | 240 | 501 | 49068916203 | not measured |
| FR-012 | #46 | haiku | opus | 2 | 2 | no | 10 | 290 | 386 | 49156955935 | not measured |
| FR-014 | #21 | haiku | opus | n/a | 0 | no | 304 | 300 | 644 | local | not measured |
| FR-015 | #23 | haiku | opus | 2 | 0 | no | 3 | 240 | 434 | 49100639936 | not measured |
| FR-016 | #33 | haiku | opus | 2 | 1 | no | 6 | 290 | 435 | 49124202735 | not measured |
| FR-018 | #27 | haiku | opus | 3 | 8 | no | 64 | 260 | 284 | local | not measured |
| FR-019 | #32 | haiku | opus | 3 | 0 | no | 27 | 200 | 304 | 49124202735 | not measured |
| FR-030 | #35 | haiku | opus | 2 | 3 | no | 36 | 280 | 505 | 49128957177 | not measured |
| FR-031 | #40 | haiku | opus | 2 | 0 | no | 7 | 250 | 417 | 49128957177 | not measured |
| FR-032 | #41 | haiku | opus | 2 | 0 | no | 6 | 200 | 306 | 49128957177 | not measured |
| FR-033 | #31 | haiku | opus | 2 | 1 | no | 8 | 220 | 268 | 49124202735 | not measured |
| FR-034 | #34 | haiku | opus | 2 | 1 | no | 7 | 260 | 468 | 49124202735 | not measured |
| FR-047 | #42 | haiku | opus | 1 | 0 | no | 4 | 300 | 594 | 49128957177 | not measured |
| FR-048 | #43 | haiku | opus | 2 | 0 | no | 7 | 150 | 123 | 49128957177 | not measured |
| FR-049 | #44 | haiku | opus | 1 | 0 | no | 4 | 300 | 1628 | 49128957177 | not measured |
| FR-065 | #49 | sonnet | opus | 2 | 2 | yes | 83 | 300 | 1075 | local | not measured |
| FR-066 | #53 | sonnet | opus | 2 | 0 | no | not measured | 250 | 331 | 49172033276 | not measured |
| FR-017 | #55 | haiku | opus | 1 | 0 | no | not measured | 200 | 266 | 49172033276 | not measured |
| FR-021 | #59 | sonnet | opus | 1 | 0 | no | not measured | 240 | 216 | 49172033276 | not measured |
| FR-022 | #62 | sonnet | opus | 2 | 0 | yes | not measured | 290 | 395 | local | not measured |
| FR-013 | #57 | haiku | none | n/a | 0 | no | 80 | 230 | 442 | local | not measured |
| FR-040 | #66 | haiku | opus | 2 | 0 | no | not measured | 280 | 534 | 49186440318 | not measured |
| FR-041 | #67 | sonnet | opus | 2 | 0 | no | not measured | 280 | 309 | 49186440318 | not measured |
| FR-042 | #68 | haiku | opus | 3 | 0 | yes | not measured | 250 | 292 | local | not measured |
| FR-043 | #69, #71 | haiku | opus | 2 | 0 | no | 197 | 290 | 471 | local | not measured |
| FR-044 | #72 | haiku | opus | 2 | 0 | no | 14 | 230 | 379 | 49215559977 | not measured |
| FR-020 | #74 | haiku | opus | 2 | 0 | no | 7 | 200 | 510 | 49215559977 | not measured |
| FR-023 | #75 | sonnet | opus | 2 | 0 | no | 8 | 250 | 297 | 49215559977 | not measured |
| FR-025 | #77 | haiku | opus | 2 | 0 | no | 15 | 280 | 443 | 49260180810 | not measured |
| FR-026 | #78 | haiku | opus | 2 | 0 | no | 9 | 260 | 419 | 49260180810 | not measured |
| FR-027 | #79 | haiku | opus | 2 | 0 | no | 8 | 210 | 342 | 49260180810 | not measured |
| FR-050 | #80 | haiku | opus | 1 | 1 | no | 10 | 220 | 145 | 49260180810 | not measured |
| FR-045 | #73 | haiku | opus | 2 | 0 | yes | 447 | 300 | 541 | local | not measured |
| FR-024 | #76 | haiku | opus | 2 | 0 | yes | 159 | 280 | 452 | local | not measured |
| FR-051 | #81 | haiku | opus | 2 | 1 | no | 136 | 200 | 170 | 49290721473 | not measured |
| FR-052 | #85 | haiku | opus | 3 | 1 | yes | 395 | 300 | 417 | local | not measured |
| FR-061 | #89 | haiku | opus | 2 | 0 | no | 155 | 300 | 622 | local | not measured |
| FR-046 | #90 | haiku | opus | 2 | 0 | no | 7 | 80 | 78 | 49381283577 | not measured |
| FR-056 | #92 | haiku | opus | 2 | 0 | no | 6 | 120 | 92 | 49381283577 | not measured |
| FR-064 | #93 | haiku | opus | 2 | 0 | no | 6 | 220 | 167 | 49381283577 | not measured |
| FR-067 | #96 | haiku | opus | 2 | 0 | no | 14 | 110 | 84 | 49580119698 | not measured |
| FR-053 | #98 | haiku | opus | 2 | 0 | no | 15 | 310 | 443 | 49580119698 | not measured |
| FR-054 | #99 | haiku | opus | 2 | 1 | no | 12 | 270 | 290 | 49580119698 | not measured |
| FR-060 | #109 | haiku | opus | 2 | 0 | no | 10 | 350 | 398 | 52855429639 | not measured |
| FR-070 | #110 | haiku | opus | 1 | 0 | no | 5 | 25 | 23 | 52855429639 | not measured |
| FR-068 | #112 | haiku | opus | 1 | 0 | no | 5 | 60 | 69 | 52855429639 | not measured |
| FR-028 | #113 | sonnet | opus | 1 | 0 | no | 3 | 200 | 15428 | 52855429639 | not measured |
| FR-035 | #114 | sonnet | opus | 2 | 0 | no | 8 | 280 | 171 | 52855429639 | not measured |
| FR-069 | #111 | sonnet | opus | 1 | 0 | yes | 18 | 70 | 49 | local | not measured |
| FR-036 | #115 | sonnet | opus | 2 | 0 | no | 196 | 280 | 205 | 52888523785 | not measured |
| FR-037 | #117 | sonnet | opus | 2 | 0 | no | 12 | 300 | 216 | 52888523785 | not measured |
| FR-039 | #119 | sonnet | opus | 2 | 0 | no | 12 | 300 | 202 | 52888523785 | not measured |
| FR-038 | #118 | sonnet | opus | 3 | 0 | yes | not measured | 300 | 213 | local | not measured |
| FR-062 | #124 | haiku | opus | 2 | 0 | no | 15 | 250 | 553 | 52908055639 | not measured |
| FR-071 | #126 | haiku | opus | 2 | 0 | no | 20 | 320 | 926 | 52908055639 | not measured |
| FR-029 | #127 | haiku | opus | 1 | 0 | no | 8 | 180 | 154 | 52908055639 | not measured |
| FR-057 | #129 | haiku | opus | 2 | 0 | no | 12 | 60 | 28 | 52952301928 | not measured |
| FR-058 | #130 | haiku | opus | 2 | 0 | no | 9 | 220 | 297 | 52952301928 | not measured |
| FR-059 | #131 | haiku | opus | 1 | 2 | no | 18 | 120 | 214 | 52952301928 | not measured |
| FR-055 | #128 | haiku | opus | 1 | 1 | yes | 583 | 200 | 102 | 52995163664 | not measured |
| FR-072 | #143 | sonnet | opus | 1 | 0 | no | 12 | 145 | 142 | 53307038521 | not measured |
| FR-073 | #144 | sonnet | opus | 2 | 0 | no | 15 | 110 | 88 | 53307038521 | not measured |

## Rework notes

What the reviewer asked to change, one line per finding, copied from the PR comment (first 170 characters). Category is one of the reviewer's check names (`tests-that-bite`, `spec-match`, `scope`, `gates`, `boundaries`, `contradictions`, `visual`, `pr-body`, `other`). Backfilled findings are `[unclassified]`: the retro classifies them. From now on the reviewer tags each finding (`.claude/agents/reviewer.md`).

### FR-001 (#9): no REQUEST_CHANGES comment found

### FR-002 (#16): 2 findings in 1 REQUEST_CHANGES review(s)
- `scripts/mutate-changed.mjs:30` (and the comment at line 9): changed files are listed with `git diff --name-status --no-renames <base>...HEAD`. specs/11 §5 step 2 says `g `[unclassified]`
- PR body (specs/11 §9): the AC table has to use the template's columns, `| AC | Test file | Test name |`, with one row per test. The Requirement line has to read `FR-002: `[unclassified]`

### FR-003 (#17): 2 findings in 1 REQUEST_CHANGES review(s)
- src/logger.ts:17: `createLogger(level: LogLevel, stream: LogStream)` makes the stream required. The requirement Scope says `createLogger(level, stream?)`, and specs/04 §7 `[unclassified]`
- tests/unit/config.test.ts:44-49: `FR-003-2 configuration reads only its arguments` does not test what FR-003-2 states ("a custom environment object decides the result wha `[unclassified]`

### FR-004 (#13): 3 findings in 1 REQUEST_CHANGES review(s)
- `tests/unit/search/normalize.test.ts:10-18` (FR-004-2): no test checks that single-character words are dropped. The only single-character words in the test are `i` and `a `[unclassified]`
- `tests/unit/search/normalize.test.ts:21-29` (FR-004-3): no test checks the end anchor of the `ss|us|is` exception. The mutant `/(ss|us|is)/` (no `$`) at `src/search/norma `[unclassified]`
- `tests/unit/search/did-you-mean.test.ts:32-33` (FR-004-5, "an adjacent transposition costs 1"): the test checks that a swap gets the discount, but not that only a true ad `[unclassified]`

### FR-005 (#10): 4 findings in 1 REQUEST_CHANGES review(s)
- scripts/generate-schemas.ts:27-33: the CLI code runs at module top level, so any `import` of this file runs it. tests/data/schemas.test.ts:4 imports `render` from it. Und `[unclassified]`
- src/data/schemas.ts:110: top-level `domAttributeSets` only checks that each value is sorted and unique. specs/05 §1 also requires "Keys sorted". The requirement says to a `[unclassified]`
- src/data/schemas.ts:115-121 and 123: `Token.path` must be "Unique within its group and mode" (specs/05 §2). Nothing checks this. This is a single-file rule, so it is in F `[unclassified]`
- PR body: the AC table lists `tests/data/schemas.test.ts` for AC-DATA-1, but that test cannot fail as written (item 1). Update the body after the fix. The other points mat `[unclassified]`

### FR-006 (#11): 1 findings in 1 REQUEST_CHANGES review(s)
- tests/helpers/tsc-sandbox.ts:50-63 drops diagnostics and tsc failures without any warning. `[unclassified]`

### FR-007 (#14): 4 findings in 1 REQUEST_CHANGES review(s)
- `tests/unit/helpers/example-checks.test.ts:63-77` (helper `tests/helpers/example-checks.ts:93-104`). Survivors `t.isIdentifier(callee.property, {})` and `t.isIdentifier(c `[unclassified]`
- `tests/unit/helpers/example-checks.test.ts:63-77` (helper `:107`). Survivor `t.isIdentifier(node.callee, {})` means `new Map()` or `new Set()` with no arguments could be `[unclassified]`
- `tests/unit/helpers/example-checks.test.ts:48-61` (helper `:71` and `:75`). Survivors `.some` -> `.every` mean a mixed import is never tested. The mixed forms are `import `[unclassified]`
- `tests/unit/helpers/example-checks.test.ts:48-61` (helper `:74`). The `^` and `$` anchors on the icon-path regex both survive. Without the anchors, `@mui/icons-material/e `[unclassified]`

### FR-008 (#18): 4 findings in 1 REQUEST_CHANGES review(s)
- `tests/fixtures/data/components.json:88` (Checkbox `inheritsFrom: null`): `node_modules/@mui/material/Checkbox/Checkbox.d.ts:129` says `inherits [ButtonBase API]`, and `B `[unclassified]`
- `tests/fixtures/data/components.json:91,108,109,110` (Checkbox `slots: []`) and `:113` area (FormControlLabel `slots: []`): specs/05 §1.1 says `slots` is "empty array whe `[unclassified]`
- `default` values drop the quotes MUI writes. specs/05 §1.2 says `default` is the "Text of the `@default` JSDoc tag, as written", and specs/08 §4.5 says "text of the `@def `[unclassified]`
- `docsUrl` is not the first Demos link (specs/05 §1.1: "first 'Demos' link in the component's JSDoc"): `[unclassified]`

### FR-009 (#19): 1 findings in 1 REQUEST_CHANGES review(s)
- `tests/fixtures/data/components.json:197` (MenuItem, "Option inside a select") and `tests/fixtures/data/components.json:222` (Select, "Outlined select"): both import `Inp `[unclassified]`

### FR-010 (#15): no REQUEST_CHANGES comment found

### FR-011 (#20): 1 findings in 1 REQUEST_CHANGES review(s)
- `src/data/schemas.ts:185-186`: the `Pattern` object does not spread `...schemaKey`, so `schemas/pattern.schema.json:100` has `"additionalProperties": false` and no `$sche `[unclassified]`

### FR-012 (#46): 2 findings in 1 REQUEST_CHANGES review(s)
- tests/unit/validate/issues.test.ts:32-33: the severity-mismatch check is not tested (FR-012-1). Both cases change an issue's severity without changing `errorCount`/`warni `[unclassified]`
- tests/fixtures/code/known-bad.expected.json:43 and :51: the messages do not follow specs/06 §6 and §10.3. In specs/06, `<X>` is a placeholder that gets replaced, angle br `[unclassified]`

### FR-014 (#21): no REQUEST_CHANGES comment found

### FR-015 (#23): 2 findings in 1 REQUEST_CHANGES review(s)
- src/errors.ts:75-80: `errorResult` leaves `suggestions` out of a `NOT_FOUND` or `NO_MATCH` body when the `ToolError` has none, so `errorResult(new ToolError('NOT_FOUND', `[unclassified]`
- tests/unit/errors.test.ts:41: `FR-015-2 error result shape per code` does not test a `NOT_FOUND` or `NO_MATCH` error built without suggestions, so the defect in item 1 go `[unclassified]`

### FR-016 (#33): 2 findings in 1 REQUEST_CHANGES review(s)
- `src/server.ts:47`: nothing checks `inputSchema: z.toJSONSchema(tool.input, { io: "input" })`. The mutants `{ io: "" }` and `{}` both survive. specs/04 §5.2 and specs/01 `[unclassified]`
- `src/server.ts:71`: nothing checks that handlers receive `{ data }`. The mutant `tool.handler(parsed.data, {})` survives. specs/04 §5.1 defines the handler as `(input, ct `[unclassified]`

### FR-018 (#27): 3 findings in 2 REQUEST_CHANGES review(s)
- **PR body, AC-CI-1 row and "Uncertain": AC-CI-1 is not met, and the reason given for leaving it pending is wrong. `[unclassified]`
- **PR body, CI evidence table, `mutation` row: the linked run does not show what the row says.** The row says "untested `src/ci-evidence-violation.ts` (live mutants)". Run `[unclassified]`
- **PR body, `baseline-guard` row and the third "Uncertain" item: this gate's input does not exist yet, so it belongs in the bootstrapped list, not under "Justin to decide" `[unclassified]`

### FR-019 (#32): 13 findings in 2 REQUEST_CHANGES review(s)
- `.github/workflows/update-baselines.yml:46`: `npx playwright test` runs from the repo root. The Playwright config lives at `example-app/playwright.config.ts` (specs/10 §5 `[unclassified]`
- `.github/workflows/update-baselines.yml:46` and `:54`: spec 10 §6 item 3 says "`--update-snapshots` limited to the declared names" and "commits only those files". The cur `[unclassified]`
- `.github/workflows/update-baselines.yml:64-69`: the spec says "uploads before and after images as an artifact". The artifact holds only the screenshots folder after the u `[unclassified]`
- `.github/workflows/update-baselines.yml:62`: `git push origin "HEAD:${{ github.event.pull_request.head.ref }}"` puts the branch name straight into the shell script. Git a `[unclassified]`
- `.github/workflows/nightly.yml:36-40`: if the `eval:llm` step fails (for example on a threshold regression), the `mutate:all` and `npm audit` steps are skipped. specs/11 `[unclassified]`
- Playwright runs with `working-directory: example-app` on `tests/visual.spec.ts`. `[unclassified]`
- Names are checked against the six specs/10 §5 names, and any other name fails the step with `exit 1`. The grep is anchored (`AC-APP-3 (a|b) matches`), so `dashboard` no l `[unclassified]`
- The `before/` and `after/` copies are added. `[unclassified]`
- The push goes to `HEAD:$HEAD_REF` through `env:`. No `${{ github.event.* }}` value is left inside a `run:` script; the only remaining uses are the `with: ref`, `concurren `[unclassified]`
- nightly.yml has `if: ${{ !cancelled() }}` on `mutate:all` and `npm audit`. `[unclassified]`
- `.github/workflows/update-baselines.yml:113-114`: the artifact path is `${{ runner.temp }}/baseline-images`, but this job runs in a `container:`. There, `$RUNNER_TEMP`, w `[unclassified]`
- `tests/unit/ci/other-workflows.test.ts:82`: the test is named `FR-019-2 ...`, but the requirement defines only FR-019-1, and specs/02 has no FR-019-2. Test names must sta `[unclassified]`
- PR body: the "Acceptance criteria and tests" table lists only the first test. Add the six tests added in 13d03c8 under FR-019-1, so the table matches the file. `[unclassified]`

### FR-030 (#35): 2 findings in 1 REQUEST_CHANGES review(s)
- `tests/unit/search/component-filter.test.ts` (and `tests/contract/list-components.memory.test.ts:56`): no test checks the sort. The fixture file already lists components `[unclassified]`
- `tests/contract/list-components.memory.test.ts:180`: the non-object arguments case uses `toMatchObject` without `message`. AC-SRV-6 requires the `field`, `rule` and `mess `[unclassified]`

### FR-031 (#40): 3 findings in 1 REQUEST_CHANGES review(s)
- tests/contract/get-component.memory.test.ts:84-92 (AC-GC-1). specs/01 §5 says to strip "a trailing `/>` or `>`". No test checks the bare `>` branch at src/tools/get-compo `[unclassified]`
- tests/contract/get-component.memory.test.ts:257-266 (FR-031-2). The spec message is `Did you mean: <s1>, <s2>?`, so the ", " separator is part of the exact text. Every te `[unclassified]`
- tests/contract/get-component.memory.test.ts:150-232 (AC-SRV-6). AC-SRV-6 in specs/02 ends with "the next valid call succeeds". The get_component cases never make a valid `[unclassified]`

### FR-032 (#41): 1 findings in 1 REQUEST_CHANGES review(s)
- tests/contract/get-tokens.memory.test.ts:174 (after the AC-SRV-6 case loop). The AC-SRV-6 coverage for get_tokens has no test for the last clause of AC-SRV-6 in specs/02: `[unclassified]`

### FR-033 (#31): 2 findings in 1 REQUEST_CHANGES review(s)
- tests/unit/search/pattern-score.test.ts:103 (`FR-033-3 ties sort by id`): this test passes even if the id tie-break is wrong or missing. `loadData` returns patterns sorte `[unclassified]`
- src/search/pattern-score.ts:54 (AC-RP-5, phrase form): no test covers the branch where a trigger matched and `terms` is empty. specs/07 §4.4 says the `; matching terms: . `[unclassified]`

### FR-034 (#34): 4 findings in 1 REQUEST_CHANGES review(s)
- tests/contract/recommend-pattern.memory.test.ts:149 (AC-RP-4, specs/01 §7 "suggestions = every pattern id, sorted"): the sort is not tested. The fixtures load in file-nam `[unclassified]`
- tests/contract/recommend-pattern.memory.test.ts:137 (AC-RP-3 "limit defaults to 3"): the default case uses "card with a table of records", which matches only 2 fixture pa `[unclassified]`
- tests/contract/recommend-pattern.memory.test.ts:137 (AC-RP-3 "rejects 0, 6 and 2.5"): the AC-RP-3 test has no rejection cases. They exist only under AC-SRV-6 names (line `[unclassified]`
- tests/contract/recommend-pattern.memory.test.ts:276 (AC-SRV-6, specs/02: "...non-object arguments; the next valid call succeeds"): each AC-SRV-6 case checks the error but `[unclassified]`

### FR-047 (#42): no REQUEST_CHANGES comment found

### FR-048 (#43): 1 findings in 1 REQUEST_CHANGES review(s)
- tests/unit/example-app/format.test.ts:10-18 (FR-048-3 dates are formatted in UTC): this test does not check the behavior it names. `example-app/src/format.ts:7` builds th `[unclassified]`

### FR-049 (#44): no REQUEST_CHANGES comment found

### FR-065 (#49): 2 findings in 1 REQUEST_CHANGES review(s)
- scripts/routing-report.mjs:118-131 (`inGroup` in `buildReport`) puts rows in a group by Score alone. specs/11 §11.4 defines the groups as "Score 5 to 10, built by Sonnet" and `[spec-match]`
- example-app/tsconfig.tsbuildinfo (new file) is a TypeScript build artifact from a local `tsc -b`. FR-065's Scope does not list it, and it should not be committed. Remove `[scope]`

### FR-066 (#53): 1 findings in 1 REQUEST_CHANGES review(s)
- `example-app/tsconfig.tsbuildinfo:1`: the PR adds a TypeScript build cache file. It is listed in `.gitignore`, so it had to be force-added, and FR-066's Scope does not in `[scope]`

### FR-017 (#55): no REQUEST_CHANGES comment found

### FR-021 (#59): no REQUEST_CHANGES comment found

### FR-022 (#62): 9 findings in 2 REQUEST_CHANGES review(s)
- tests/data/generator/props.test.ts:41-58 (and the component list at :12): FR-022-2 requires that "for every prop listed with values in the specs/05 §7.1 table, the extrac `[tests-that-bite]`
- tests/data/generator/props.test.ts:84-86: this check cannot detect a broken description cut. If `cut` drops the `…` (for example `slice(0, max - 1)` without the suffix),  `[tests-that-bite]`
- tests/data/generator/props.test.ts:67-88: nothing tests the type cut (299 characters plus `…` when over 300; FR-022-4, specs/08 §4.4). No prop on the tested components ha `[tests-that-bite]`
- tests/data/generator/props.test.ts:75: the deprecation check is vacuous, because no prop on the tested components has `@deprecated`. FR-022-4 requires `deprecated` and `d `[tests-that-bite]`
- tests/data/generator/props.test.ts:27-39: FR-022-1's third rule ("anything else is a prop") is never tested. That is the `decls[0]` fallback at scripts/snapshot/props.ts: `[tests-that-bite]`
- tests/data/generator/props.test.ts:90-99: FR-022-5 checks only that `input` and `root` are present. Fix: assert TextField's full slot list exactly: `["formHelperText", "h `[tests-that-bite]`
- scripts/snapshot/props.ts:69-76: the 300-character cut only runs on the no-values branch. specs/08 §4.4 applies "`type` longer than 300 characters is cut to 299 character `[spec-match]`
- No code change in this PR; for the orchestrator. Slot `description` limits conflict. specs/08 §4.7 says slot descriptions follow "same rules as §4.5", which is a 500-char `[contradictions]`
- scripts/snapshot/props.ts:83-98: the prop keys come out in the wrong order. The object literal sets `name, type, required, description`, and `default` is added after it ( `[spec-match]`

### FR-013 (#57): no REQUEST_CHANGES comment found

### FR-040 (#66): 4 findings in 1 REQUEST_CHANGES review(s)
- src/validate/bindings.ts:64: no test covers a named import from a component subpath. The mutant `componentPath && true` survives, which would bind `import { buttonClasses }  `[tests-that-bite]`
- src/validate/bindings.ts:62: no test covers a default import from the bare `@mui/material` root. The mutant `source === MUI && true` survives and would turn `import X fr `[tests-that-bite]`
- src/validate/bindings.ts:21: no test needs the `$` anchor in `MUI_COMPONENT_PATH`, so the mutant without it survives. Add `import B from '@mui/material/Button/Button'` to t `[tests-that-bite]`
- tests/unit/validate/bindings.test.ts:160: the test name says "is bound, not intrinsic", but the test asserts intrinsic. Rename it to match what it checks. `[other]`

### FR-041 (#67): 2 findings in 1 REQUEST_CHANGES review(s)
- tests/unit/validate/rules/unknown-component.test.ts:36 (the `FR-041-1 position, message and fix` test) does not test the suggestion order. FR-041-1 and specs/06 §5 say th `[tests-that-bite]`
- tests/contract/validate-code.memory.test.ts:67-78 (`AC-SRV-6 validate_code <case>`) only checks `code`, `field` and `rule`, using `toMatchObject`. AC-SRV-6 (specs/02) als `[tests-that-bite]`

### FR-042 (#68): 4 findings in 2 REQUEST_CHANGES review(s)
- tests/unit/validate/rules/unknown-prop.test.ts:31 and tests/unit/validate/rules/invalid-variant.test.ts:27: the "uncurated MUI export" case renders `<Styled ...>`. `Style `[tests-that-bite]`
- tests/unit/validate/rules/unknown-prop.test.ts:23-28: every fixture component includes AriaAttributes, Attributes, DOMAttributes and RefAttributes, so `aria-label`, `key` `[tests-that-bite]`
- src/validate/rules/invalid-variant.ts:19 and :45: the guards for `JSXSpreadAttribute`, `JSXNamespacedName` and valueless attributes (`<Button variant />`) are never hit. `[boundaries]`
- tests/unit/validate/rules/unknown-prop.test.ts:41-46: the "narrowed" `allowedAttributes` is built from all of Button's prop names. The fixture Button has a `children` pro `[tests-that-bite]`

### FR-043 (#69, #71): 5 findings in 1 REQUEST_CHANGES review(s)
- src/validate/rules/hardcoded-color.ts:44-45: the rule checks only `property.value` itself. When a style property's value is a `ConditionalExpression` or `LogicalExpression`, the st `[spec-match]`
- tests/unit/validate/rules/hardcoded-color.test.ts: the mutation job shows that the specs/06 §8.1 item 2 boundaries go untested. These mutants all survive: `resolve(eleme `[tests-that-bite]`
- tests/unit/validate/color.test.ts: the HSL conversion is only tested at hue 0 and hue 240, so the sector branches at src/validate/color.ts:96-97 have no coverage at all ( `[tests-that-bite]`
- src/data/indexes.ts:65: the mutant `parsed !== undefined` -> `true` survives, so no test checks that palette tokens whose value is not a color are left out of `paletteRgb` `[tests-that-bite]`
- src/data/indexes.ts:39-55: `buildPatternTerms` is reformatted with no change in behavior. The requirement does not need this (CLAUDE.md rule 5, no drive-by refactors). R `[scope]`

### FR-044 (#72): 5 findings in 1 REQUEST_CHANGES review(s)
- tests/unit/validate/rules/hardcoded-spacing.test.ts: no test has a px string inside `style`. The surviving mutant at src/validate/rules/hardcoded-spacing.ts:41 (`numbers  `[tests-that-bite]`
- tests/unit/validate/rules/hardcoded-spacing.test.ts: no test covers numbers in an MUI attribute. The surviving mutant at src/validate/rules/hardcoded-spacing.ts:87 (`insp `[tests-that-bite]`
- tests/unit/validate/rules/hardcoded-spacing.test.ts: the attribute path is tested only with `spacing="16px"`. These mutants survive: `[tests-that-bite]`
- src/validate/rules/hardcoded-spacing.ts:7-17: every entry of `SPACING_KEYS` except `p`, `margin` and `padding` survives the empty-string mutation. specs/06 §9.1 gives an  `[tests-that-bite]`
- src/validate/rules/hardcoded-spacing.ts:50-57: `inspectValue` calls itself on every nested `ObjectExpression`, so it searches to any depth under a spacing key. `<Box sx={ `[spec-match]`

### FR-020 (#74): 1 finding in 1 REQUEST_CHANGES review(s)
- tests/unit/scripts/generator-cli.test.ts:209-218 covers the "invalid curation file" case of FR-020-3 only with malformed JSON (`{ not json`). Nothing exercises the curati `[tests-that-bite]`

### FR-023 (#75): 1 finding in 1 REQUEST_CHANGES review(s)
- curation/token-usage.json:16: the rule `typography.h*` also matches the top-level token `typography.htmlFontSize`, because `*` matches one or more characters. That token `[spec-match]`

### FR-025 (#77): 4 findings in 1 REQUEST_CHANGES review(s)
- curation/components.json:312, :295, :143: keywords repeat the component name (`sort` for TableSortLabel, `row` for TableRow, `list icon` for ListItemIcon); specs/08 §6 item 2 `[spec-match]`
- curation/components.json:6, :120: Avatar and ListItemButton summaries describe how the component looks, not what it is for (specs/08 §6 item 1) `[spec-match]`
- curation/components.json:14 and the Avatar example: `aria-label` on a role-less div is ignored; add `role="img"` and say so in the a11y note (specs/08 §6 item 3) `[spec-match]`
- curation/components.json:71, :280: Divider and TablePagination a11yNotes are about layout and page props, not accessibility (specs/08 §6 item 3) `[spec-match]`

### FR-026 (#78): 2 findings in 1 REQUEST_CHANGES review(s)
- curation/components.json:30, :127, :468, :638: keywords repeat the component name (`title` for AlertTitle, `card actions` for CardActions, `snack` for Snackbar, `bar` for Toolbar); specs/08 §6 rule 2 `[spec-match]`
- curation/components.json:26, :103, :426, :445: AlertTitle, Card, Paper and Skeleton summaries describe how the component looks, not what it is for (specs/08 §6 rule 1) `[spec-match]`

### FR-027 (#79): 2 findings in 1 REQUEST_CHANGES review(s)
- curation/components.json:650, :668: keywords repeat the component name (`step` for Step, `label` for StepLabel); specs/08 §6 rule 2 `[spec-match]`
- curation/components.json:888: the Tabs example has a tabpanel with no id or aria-labelledby and tabs with no aria-controls, contradicting its own a11y note `[other]`

### FR-050 (#80): no REQUEST_CHANGES comment found
- CI failed once (run 49267985466, visual): FR-047-1 and FR-048-1 asserted the login placeholder text "Login"; the fix checks for "Sign in" instead.

### FR-045 (#73): 11 findings in 2 REQUEST_CHANGES review(s)
- src/validate/rules/a11y-missing-label.ts:122. The mutant that drops `attribute.name.name !== "control"` survives. specs/06 §10.2 item 6 (FR-045-1) only counts a control t `[tests-that-bite]`
- src/validate/rules/a11y-missing-label.ts:125. The mutant that drops `target.name !== "FormControlLabel"` survives. The existing negative case uses `<Foo>`, which is not M `[tests-that-bite]`
- src/validate/rules/a11y-missing-label.ts:82. `isMui && CONTROL_TYPES.has(target.name)` mutated to `true` survives. Item 6 applies only to `Checkbox`, `Radio` and `Switch` `[tests-that-bite]`
- src/validate/rules/a11y-missing-label.ts:139. `target.name === "label"` mutated to `true` survives. Item 7 only counts a `label` element, `InputLabel` or `FormLabel` with `[tests-that-bite]`
- src/validate/rules/a11y-missing-label.ts:40. `target.kind === "intrinsic" && target.name === "input"` mutated to `true` (and to `||`) survives. specs/06 §10.1 exempts onl `[tests-that-bite]`
- src/validate/rules/a11y-missing-label.ts:105. `.some` mutated to `.every` survives, because every item-4 test object has a single key. Item 4 says "containing ... a key". `[tests-that-bite]`
- src/validate/rules/a11y-icon-button-label.ts:45. The mutant that drops `tooltip.name !== "Tooltip"` survives. specs/06 §11 item 4 (FR-045-2) requires a MUI `Tooltip`. Add `[tests-that-bite]`
- src/validate/rules/a11y-icon-button-label.ts:54. `text !== undefined && ...` mutated to `true && ...` survives. Under that mutant a non-literal child crashes the rule. sp `[tests-that-bite]`
- src/validate/rules/a11y-missing-label.ts:17-20. Replacing `"Input"`, `"OutlinedInput"`, `"FilledInput"` or `"InputBase"` with `""` survives. FR-045-1 says the rule checks `[tests-that-bite]`
- src/validate/rules/a11y-missing-label.ts:140. `target?.kind === "mui" && (true)` and `: true` both survive. specs/06 §10.2 item 7 accepts only a `label` element, `InputLa `[tests-that-bite]`
- Two guards that keep the rule from throwing have no test (AC-VC-7: validate never throws). `[boundaries]`
- Escalated after round 2 (needs-human); Justin's session applied the round 2 fixes plus three more mutant-killing rows in 519e805 and merged. No reviewer run after that.

### FR-024 (#76): 5 findings in 2 REQUEST_CHANGES review(s)
- curation/components.json:87: FormControlLabel has the keyword `"label"`, and curation/components.json:344: ToggleButton has the keyword `"toggle"`. Both words are already `[spec-match]`
- curation/components.json:208: OutlinedInput has the keyword `"outline"`, which is part of the name (`Outlined`). Search matches by substring (specs/07 §2), so this keywor `[spec-match]`
- curation/components.json:203: the OutlinedInput summary "Text input with a border and a notch for its label, ..." says how the component looks. specs/08 §6 rule 1 says th `[spec-match]`
- curation/components.json:223: the Radio summary starts with "Round control", which also describes how it looks (specs/08 §6 rule 1). Drop "Round", for example "Control th `[spec-match]`
- curation/components.json:365 and :362: ToggleButtonGroup has the keyword `"button group"`. Every word in it is part of the name, and it is a substring of the splitCamel h `[spec-match]`
- Escalated after round 2 (needs-human; the round 2 finding was one round 1 missed); Justin's session applied it in 053d188, resolved the curation merge conflict and merged. No reviewer run after that.

### FR-051 (#81): 3 findings in 1 REQUEST_CHANGES review(s)
- example-app/tests/accounts.spec.ts:23-25: the test checks that `$4,218.55` and `$4,018.55` appear somewhere in the Everyday Checking card, but not which one is the curren `[tests-that-bite]`
- example-app/tests/accounts.spec.ts:15-16: FR-051-1 requires "two account cards", but the test only looks up the two cards by name. A duplicated or extra card would still  `[tests-that-bite]`
- example-app/src/screens/AccountsScreen.tsx:75-80: specs/09 §2.2 (which specs/10 §4 applies to this screen) says the card shows the "available balance as secondary text".  `[spec-match]`
- CI failed once (run 49270174348, visual): the FR-047-1 routing test asserted the exact accounts placeholder text "Accounts"; the fix uses `toContainText`.

### FR-052 (#85): 4 findings in 2 REQUEST_CHANGES review(s)
- example-app/tests/trade.spec.ts:51: FR-052-2 says "invalid fields show their error state and helper text", but the Symbol field is never left empty after the other fie `[tests-that-bite]`
- example-app/tests/trade.spec.ts:15-17 and :78: the "Order side" group is only checked in its default state, and the review asserts `Order side: Buy`. A screen that ha `[tests-that-bite]`
- example-app/tests/trade.spec.ts:104: FR-052-3 says "Place order sends the order", and specs/10 §4 says it "calls POST /api/orders and shows the returned id". The test `[tests-that-bite]`
- (reopened) example-app/tests/trade.spec.ts:99-107 and :140-142: round 1 finding 2 asked the test to assert `Order side: Sell` on the review step, but the fix switched b `[tests-that-bite]`
- CI failed once (run 49296720529, visual): the FR-047-1 routing test asserted the exact trade placeholder text "Trade"; the fix uses `toContainText`.
- Escalated after round 2 (needs-human, a `(reopened)` finding); Justin's session applied the fix in d3e2042 and removed the label. Round 3 (loop run 49367550020) approved, but that run stopped before merging; Justin's local session merged it.

### FR-061 (#89): 2 findings in 1 REQUEST_CHANGES review(s)
- evals/llm/builder.ts:183: the default-export check is a regex (`/\bexport\s+default\b/`) on the raw source. That does not check what specs/03 §3.4 item 3 asks ("It must `[spec-match]`
- evals/llm/builder.ts:180 (and `BuildInput` at :46): specs/03 §3.4 item 2 says to "Write the code to `.cache/eval-sandbox/<case>/Screen.tsx` and typecheck it with `tests/he `[spec-match]`
- Loop run 49367550020 stopped before sending the round 1 fixes to the builder; Justin's local session ran the fix round (8e0f222) and round 2. The builder's reply and the round 2 APPROVE were posted from Justin's GitHub account, because that session's `gh` is signed in as Justin.

### FR-046 (#90): 1 finding in 1 REQUEST_CHANGES review(s)
- tests/contract/validate-code-fixtures.memory.test.ts:29-55: the Scope says the file calls `validate_code` on each `tests/fixtures/code/*.tsx`, but `parse-error.tsx` never went through the MCP client. `[spec-match]`

### FR-056 (#92): 1 finding in 1 REQUEST_CHANGES review(s)
- tests/contract/stdio.test.ts:120: the AC-SRV-1 test sent `initialize` but threw the response away, so it would still pass if initialize returned a JSON-RPC error; AC-SRV-1 requires the server to complete `initialize`. `[tests-that-bite]`

### FR-064 (#93): 2 findings in 1 REQUEST_CHANGES review(s)
- README.md:52-69: the "Development commands" table left out eight specs/11 §1 scripts (`mutate:all`, `app:build`, `test:visual`, `audit:prod`, `guard:baselines`, `routing:score`, `routing:report`, `retro:check`). `[spec-match]`
- tests/unit/docs/readme.test.ts:63-66: FR-064-3 checked only that each env variable name and default string appear somewhere, so a default could drift from its variable unnoticed. `[tests-that-bite]`

### FR-067 (#96): 2 findings in 1 REQUEST_CHANGES review(s)
- tests/data/generator/program.test.ts:99: FR-067-2 says "built over the real curation, the program reports no problems", but the test built over a one-entry synthetic curation, so a false positive on another curated alias line would not fail it. `[tests-that-bite]`
- tests/data/generator/program.test.ts:115: FR-067-3 requires that "the other curated components are unaffected", but the test checked this only for Button. `[tests-that-bite]`

### FR-053 (#98): 5 findings in 1 REQUEST_CHANGES review(s)
- example-app/src/screens/TransactionsScreen.tsx:62-64: `data-testid="screen-ready"` was on the h1, which renders before the data loads, and there was no Skeleton state (specs/10 §2). `[spec-match]`
- example-app/src/screens/TransactionsScreen.tsx:1-19: no `CardHeader`, which specs/09 §2.4 lists among the transaction-history components. `[spec-match]`
- example-app/src/screens/TransactionsScreen.tsx:38-45: the debounce effect ran on mount and reset the page to 1 after 300 ms, undoing an early page change and sending a second request. `[boundaries]`
- example-app/tests/transactions.spec.ts:101-104: the debounce test passed with any debounce between about 150 ms and 5 s, so 300 ms was not pinned. `[tests-that-bite]`
- example-app/tests/transactions.spec.ts:22-24: no test checked the search icon that FR-053-1 requires. `[tests-that-bite]`

### FR-054 (#99): 1 finding in 1 REQUEST_CHANGES review(s)
- CI (visual job, run 49588723448): example-app/tests/routing.spec.ts FR-047-1 and FR-047-2 still asserted the exact placeholder text "Dashboard"; the builder had run only the specs it touched, not the full Playwright suite. `[unclassified]`
- example-app/tests/dashboard.spec.ts:18-19: FR-054-1 checked only that each signed card had some aria-hidden svg, so an inverted `isGain` or swapped arrows would pass. `[tests-that-bite]`

### FR-060 (#109): 1 finding in 1 REQUEST_CHANGES review(s)
- tests/unit/evals/score.test.ts:89: the models-or-efforts test changed only efforts, so the mutant that ignores `model` in the baseline comparison (evals/llm/score.ts:71) survived; found by a manual Stryker run, since the CI mutation job covers only src/. `[tests-that-bite]`

### FR-035 (#114): 1 finding in 1 REQUEST_CHANGES review(s)
- data/patterns/login.json:49: the `exampleCode` focused the error Alert only on the first failed sign-in, because the effect depended on a `failed` boolean that stayed `true`; specs/09 §2.1 says to move focus to the Alert when sign-in fails. `[spec-match]`

### FR-036 (#115): 5 findings in 1 REQUEST_CHANGES review(s)
- data/patterns/account-overview.json:45: the masked-number `Typography` (a `<p>`) carried `aria-label`, which the paragraph role prohibits, so the masked number had no accessible name (specs/09 §2.2, FR-036-1). `[spec-match]`
- tests/data/patterns/account-overview.test.ts:100-102: the masked-number checks were `toContain` checks on the whole source, so the label could sit on another element or one that cannot be named. `[tests-that-bite]`
- tests/data/patterns/account-overview.test.ts:95-98: the test did not check that `account.name` is inside the `component="h2"` element. `[tests-that-bite]`
- tests/data/patterns/account-overview.test.ts:112-117: the button loop checked the whole source for `${account.name}`, not each button's `aria-label`. `[tests-that-bite]`
- tests/data/patterns/account-overview.test.ts:104-106: the test did not check that the Card sits inside a Grid item inside the `Grid container`. `[tests-that-bite]`

### FR-037 (#117): 2 findings in 1 REQUEST_CHANGES review(s)
- data/patterns/trade-entry.json (exampleCode, Symbol TextField): the symbol message could never show, because `errors.symbol` was set only for an empty value while the field showed it only for a non-empty one; emptied quantity and price fields hid their messages too (specs/09 §2.3, the pattern's own a11yNotes). `[spec-match]`
- tests/data/patterns/trade-entry.test.ts:115-119: the FR-037-1 price checks were not tied to the price TextField, so moving the `$` adornment or dropping `label={priceLabel}` still passed. `[tests-that-bite]`

### FR-039 (#119): 2 findings in 1 REQUEST_CHANGES review(s)
- tests/data/patterns/dashboard.test.ts:92-126: the FR-039-1 test counted elements across the whole file but never checked nesting, so moving the h1 out of the AppBar/Toolbar, the LinearProgress out of the Allocation card, or the content out of `Container component="main"` still passed (specs/09 §2.5). `[tests-that-bite]`
- PR body: it did not follow .github/pull_request_template.md (no Requirement heading, Checked locally checklist or Uncertain section; the AC table had no Test file column and truncated test names). `[pr-body]`

### FR-038 (#118): 5 findings in 2 REQUEST_CHANGES review(s)
- tests/data/patterns/transaction-history.test.ts:104: the Date header label was never checked, because the test put the literal "Date" in place of the text inside `TableSortLabel`. `[tests-that-bite]`
- tests/data/patterns/transaction-history.test.ts:107: the test checked only that `sortDirection` exists, so `sortDirection={false}` passed. `[tests-that-bite]`
- tests/data/patterns/transaction-history.test.ts:120-121: the test did not check that the `aria-live` element holds the result count. `[tests-that-bite]`
- tests/data/patterns/transaction-history.test.ts:93-96, 115-117: the InputAdornment, `colSpan` and Chip checks were not tied to their elements. `[tests-that-bite]`
- Round 2, tests/data/patterns/transaction-history.test.ts:141-142: replacing the visible count with static text still passed, because the plural ternary also reads `filtered.length`. `[tests-that-bite]` (reopened)
- The round 2 fix was made by Justin's local session (Opus), not the builder.

### FR-062 (#124): 2 findings in 1 REQUEST_CHANGES review(s)
- tests/unit/evals/judge.test.ts:88-97: the message-order test did not check the pattern's `layoutNotes` and `a11yNotes`, so deleting them from the judge message still passed (specs/03 §3.5). `[tests-that-bite]`
- tests/unit/evals/judge.test.ts:81: the request assertion did not check `output_config.format`, so dropping `zodOutputFormat(JudgeResult)` still passed (specs/03 §3.5). `[tests-that-bite]`

### FR-071 (#126): 6 findings in 1 REQUEST_CHANGES review(s)
- tests/unit/evals/run.test.ts:361: the FR-062-1 record-baseline test ran one case, so the case score and the average were equal and breaking either still passed. `[tests-that-bite]`
- evals/llm/run.ts:457-458: an inconclusive run with no flags exited 2 without the specs/03 §5 message `inconclusive: no usable model answer after a retry`. `[spec-match]`
- evals/llm/run.ts:255-256: an inconclusive case was written without its extracted code (specs/03 §3.7). `[spec-match]`
- evals/llm/run.ts:236-243: a validation or typecheck hard fail was written without its extracted code (specs/03 §3.7). `[spec-match]`
- tests/unit/evals/run.test.ts:377-470: repeated FR-062's two `FR-062-2 Markdown report` tests, which are out of scope. `[scope]`
- PR body: the Break checks table left out most AC-EVAL-2 and FR-062-1 statements (specs/02 §4). `[pr-body]`

### FR-057 (#129): 1 finding in 1 REQUEST_CHANGES review(s)
- tests/data/examples.test.ts:61: the fixture test checked a hardcoded list of three ids, so an added fixture pattern with a hardcoded color still passed (AC-DATA-5). `[tests-that-bite]`

### FR-058 (#130): 1 finding in 1 REQUEST_CHANGES review(s)
- PR body, Break checks table: every break edited a test assertion rather than code or data, the D-11 row claimed a break that was never run, the D-15 break did not falsify its statement, and several statements had no break (specs/02 §4). `[tests-that-bite]`

### FR-059 (#131): 0 findings, 2 failed CI runs
- The `quality` job failed once on two 5000 ms timeouts in tests the PR did not touch (`tests/unit/evals/builder.test.ts` AC-EVAL-2 comment-only export default, `tests/unit/evals/run.test.ts` FR-062-1 record-baseline). An empty commit re-ran CI, which passed with no code change. `[ci-flake]`
- The `node-24` job then failed once on the same FR-062-1 record-baseline timeout; another run passed with no code change. `[ci-flake]`

### FR-055 (#128): 0 findings, 1 failed CI run
- The `visual` job failed because the six baselines did not exist yet, and the update-baselines workflow could not write them (`sh` in the Playwright container, no `gh`). Escalated as `needs-human`; Justin's local session fixed the workflow (#135), wrote the baselines and re-ran CI. `[other]`
- Reviewer note, not a finding: in the light theme the selected tab is no longer visually distinct (the Tabs indicator is primary on a primary AppBar). A later task could set `indicatorColor="secondary"`.

### FR-073 (#144): 3 findings in 1 REQUEST_CHANGES review(s)
- tests/data/patterns/trade-entry.test.ts:70: FR-073-1 says the Symbol `helperText` "is exactly `Enter a known symbol`". The test used `toContain`, so `Enter a known symbol.` still passed. `[tests-that-bite]`
- tests/data/patterns/trade-entry.test.ts:77: FR-073-1 says "An empty symbol still gives `Enter a symbol`"; changing it to `Enter a symbol first` still passed (specs/02 §4). `[tests-that-bite]`
- PR body, Break checks table: no rows for FR-073-2, FR-073-4 or the two FR-073-1 messages, and the FR-073-3 row said "no" (specs/02 §4). `[pr-body]`
