# 02 Acceptance criteria

A requirement is done only when every criterion it cites has a test whose name starts with the criterion ID, and every gate in §2 is green.

## 1. Criteria

### 1.1 Server (`SRV`)

| ID | Criterion | Test location | Track |
|---|---|---|---|
| AC-SRV-1 | Started with `node dist/index.js` and a valid data dir, the server completes `initialize` over stdio, and `tools/list` returns exactly the five tools of `01` §1 in order, each with `title`, `description` (exact text from `01`), `inputSchema` and `outputSchema` with root `"type": "object"`, and the annotations of `04` §5.1 | `tests/contract/stdio.test.ts` | G (needs all tools) |
| AC-SRV-2 | The server answers `ping`, and the `initialize` result carries the server name, version and `instructions` of `04` §5 | `tests/contract/stdio.test.ts` | A |
| AC-SRV-3 | With a missing or invalid data dir, the process exits with code 1 within 5 s, stderr names the file and the problem, and stdout is empty | `tests/contract/stdio.test.ts` | A |
| AC-SRV-4 | During a session that calls every registered tool, every line on stdout parses as a JSON-RPC message | `tests/contract/stdio.test.ts` | A, then extended in G |
| AC-SRV-5 | Calling an unknown tool returns a JSON-RPC `InvalidParams` error, and a following valid call succeeds | `tests/contract/dispatcher.memory.test.ts` | A |
| AC-SRV-6 | For every tool, each invalid input in its table (`01`) returns `INVALID_INPUT` with the `field`, `rule` and `message` of `01` §3.2: missing required, wrong type, out of range, enum mismatch, unknown field, non-object arguments; the next valid call succeeds | `tests/contract/<tool>.memory.test.ts` | C, D, E |
| AC-SRV-7 | A test-only tool that throws returns `INTERNAL` with the message of `01` §3.2, logs the stack to stderr, and the next call succeeds | `tests/contract/dispatcher.memory.test.ts` | A |
| AC-SRV-8 | Every success result has `structuredContent` valid against the tool's output schema, and `JSON.parse(content[0].text)` deep-equals it; error results have no `structuredContent` | `tests/contract/<tool>.memory.test.ts` | C, D, E |
| AC-SRV-9 | Calling any tool twice with the same input returns byte-identical results | `tests/contract/<tool>.memory.test.ts` | C, D, E |
| AC-SRV-10 | `DS_MCP_DATA_DIR` and `DS_MCP_LOG_LEVEL` behave as `04` §6, including the fallback for an invalid log level | `tests/unit/config.test.ts` | A |

### 1.2 Data (`DATA`)

| ID | Criterion | Test location | Track |
|---|---|---|---|
| AC-DATA-1 | `schemas/*.schema.json` equal fresh output of `scripts/generate-schemas.ts` | `tests/data/schemas.test.ts` | A |
| AC-DATA-2 | Fixtures load without errors; for each integrity check I-1 to I-8 (`05` §6) a modified copy of the fixtures fails with an error naming that check's file and item | `tests/unit/data/load.test.ts` | A |
| AC-DATA-3 | `data/` loads without errors | `tests/data/real-data.test.ts` | B |
| AC-DATA-4 | Every component example and pattern `exampleCode`, in `data/` and in the fixtures, has zero typecheck errors in the sandbox | `tests/data/examples.test.ts` | B6 (components), D (patterns), A3 (fixtures) |
| AC-DATA-5 | Every component example in `data/` and every fixture pattern `exampleCode` has zero `validate_code` issues (pattern examples in `data/` are AC-VC-5) | `tests/data/examples.test.ts` | G1 (needs B6 and E5) |

### 1.3 Generator (`GEN`)

| ID | Criterion | Test location | Track |
|---|---|---|---|
| AC-GEN-1 | `npm run snapshot:check` exits 0 (regeneration is byte-identical) | CI `quality` job and `tests/data/snapshot.test.ts` | B |
| AC-GEN-2 | Type parity for Button, TextField, Select, Table, Card, Dialog, AppBar: a generated TSX file that, for every snapshot prop `p` of `C`, declares `type _ = CProps['p']`; for every value `v` in `p.values` declares `const _: NonNullable<CProps['p']> = 'v'`; and for every prop with `values` asserts `Exclude<NonNullable<CProps['p']>, <values union>>` is `never`, with `| false` added to the values union only when the snapshot `type` of `p` has a `false` member (`08` §4.4), typechecks with zero errors. A control file using a made-up prop name must fail. | `tests/data/type-parity.test.ts` | B |
| AC-GEN-3 | Every palette token in both modes equals the value at the same path in `createTheme()` or `createTheme({ palette: { mode: 'dark' } })`; every `spacing(n)` equals `theme.spacing(n)`; every shadow equals `theme.shadows[i]` | `tests/data/token-parity.test.ts` | B |
| AC-GEN-4 | Given a curation file naming a component that MUI does not export, the generator exits 1 with the message of `08` §2 and writes nothing | `tests/unit/scripts/generate-snapshot.test.ts` | B |
| AC-GEN-5 | Every curated component is in `components.json` with every field, and `meta.muiVersion` equals the installed `@mui/material` version | `tests/data/real-data.test.ts` | B |
| AC-GEN-6 | Given a token-usage file missing a rule, the generator exits 1 and lists every unmatched path | `tests/unit/scripts/generate-snapshot.test.ts` | B |

### 1.4 `list_components` (`LC`)

| ID | Criterion | Track |
|---|---|---|
| AC-LC-1 | No arguments: every component, sorted by name, `total` equals the array length | C |
| AC-LC-2 | `category`: exactly the components of that category | C |
| AC-LC-3 | `query`: the matching rules of `07` §5, including the fixture examples there | C |
| AC-LC-4 | `category` and `query` together: the intersection | C |
| AC-LC-5 | No match: success with `total: 0` and `components: []` | C |
| AC-LC-6 | Unknown category: `INVALID_INPUT`, `field: "category"`, `rule: "enum"`, message lists the six categories | C |

### 1.5 `get_component` (`GC`)

| ID | Criterion | Track |
|---|---|---|
| AC-GC-1 | `Button`, `button`, `BUTTON`, ` Button `, `@mui/material/Button`, `<Button />` all return Button | C |
| AC-GC-2 | Output has every field of `01` §5; `variants` holds exactly the props with `values`; `import` is the exact line | C |
| AC-GC-3 | `Buton` gives `NOT_FOUND` with first suggestion `Button`; `Txtfield` gives `TextField`; a name with no close match gives empty `suggestions` and the list_components message | C |
| AC-GC-4 | An exported but uncurated name (`ButtonBase` in the fixtures) gives `NOT_FOUND` with the "exported by @mui/material but is not documented" message | C |

### 1.6 `get_tokens` (`GT`)

| ID | Criterion | Track |
|---|---|---|
| AC-GT-1 | `group` and `mode` return that group's tokens for that mode in snapshot order, each with `group` set | C |
| AC-GT-2 | `mode` defaults to `light` | C |
| AC-GT-3 | No `group`: `group: "all"` and every group's tokens in `TokenGroup` order | C |
| AC-GT-4 | Light and dark differ for `palette.background.default`; every non-palette group is identical between modes | C |

### 1.7 `recommend_pattern` (`RP`)

| ID | Criterion | Track |
|---|---|---|
| AC-RP-1 | For every pattern and every one of its triggers, `need: <trigger>` ranks that pattern first (fixtures and `data/`) | D |
| AC-RP-2 | Every row of the fixture table in `07` §4.6 holds exactly: ids, order, scores, first `matchReason` | D |
| AC-RP-3 | `limit` defaults to 3, accepts 1 to 5, rejects 0, 6 and 2.5; fewer matches return fewer results | D |
| AC-RP-4 | No match gives `NO_MATCH` with all pattern ids sorted as `suggestions`; with no patterns loaded, the empty-patterns message | D |
| AC-RP-5 | `matchReason` follows `07` §4.4 in the phrase and no-phrase forms | D |
| AC-RP-6 | A `draft` pattern is returned with `status: "draft"` | D |
| AC-RP-7 | Against `data/`, the scores in `09` §1 hold | G (after the five patterns) |

### 1.8 `validate_code` (`VC`)

| ID | Criterion | Track |
|---|---|---|
| AC-VC-1 | `known-bad.tsx` gives exactly the issues of `06` §12.1, in order, with the stated counts and fixes | E |
| AC-VC-2 | `known-good.tsx` gives `valid: true` and no issues | E |
| AC-VC-3 | `parse-error.tsx` gives exactly one `parse-error` issue and does not throw | E1 |
| AC-VC-4 | Each rule's case table in `06` §13 passes: every "Reported" case yields exactly one issue of that rule, every "Not reported" case none | E1 to E5 |
| AC-VC-5 | Every pattern `exampleCode` in `data/` gives zero issues of any severity | D |
| AC-VC-6 | A `code` of exactly 20480 UTF-8 bytes is accepted; 20481 bytes gives `INVALID_INPUT` with `rule: "max_bytes"`; whitespace-only code gives `min_length` | E1 |
| AC-VC-7 | Property test (`fast-check`, at least 500 runs) over arbitrary strings and random edits of the fixture snippets: `validate` never throws and its output always passes the output schema | E1, extended by each rule task |
| AC-VC-8 | A realistic snippet of about 20 KB that parses without error, built from the five pattern examples, validates in under 2000 ms in CI | G (after the five patterns) |

### 1.9 Patterns (`PAT`)

| ID | Criterion | Track |
|---|---|---|
| AC-PAT-1 | Each pattern file passes the schema and contains the exact `name` and `summary`, and every required trigger and keyword of `09` §1 | D |
| AC-PAT-2 | Each pattern's `components` equals the set of MUI components its `exampleCode` imports and is a superset of the components listed in `09` §2 | D |
| AC-PAT-3 | Each `exampleCode` follows `09` §3 rules 1, 2, 3 and 7 (checked by parsing the code) | D |

### 1.10 Example app (`APP`)

| ID | Criterion | Track |
|---|---|---|
| AC-APP-1 | `npm run app:build` and the workspace typecheck succeed | F |
| AC-APP-2 | Each route renders `screen-ready` with mock data and logs no console errors | F |
| AC-APP-3 | The six screenshots of `10` §5 match their baselines in the Playwright image | F |
| AC-APP-4 | axe finds no `serious` or `critical` violations on the five light screens | F |
| AC-APP-5 | Each screen file in `example-app/src/screens/` gives zero `validate_code` issues | F7 (needs E5 and B6) |
| AC-APP-6 | The MSW handlers return the responses of `10` §3, including both error cases | F |

### 1.11 Evals (`EVAL`)

| ID | Criterion | Track |
|---|---|---|
| AC-EVAL-1 | Deterministic cases D-01 to D-15 all pass | G |
| AC-EVAL-2 | Harness unit tests with a stub client cover `03` §3.9 | G |
| AC-EVAL-3 | A live run writes the result file of `03` §3.7 and passes `--compare` against the recorded baseline | G |

### 1.12 CI (`CI`)

| ID | Criterion | Track |
|---|---|---|
| AC-CI-1 | The CI task's PR links one failing run per gate in §2 on a deliberate violation, then a passing run, for each gate whose input exists at that point; it lists the bootstrapped gates, and the task that first gives each one its input links that gate's first enforced run | A |
| AC-CI-2 | `mutate-changed`'s file selection is unit-tested: added and modified `src/**/*.ts` kept, `src/index.ts`, deleted files, tests and non-TS files dropped | A |
| AC-CI-3 | The baseline guard is unit-tested for each rule in `10` §6, allowed and rejected | A |

### 1.13 Builder routing (`RT`)

| ID | Criterion | Track |
|---|---|---|
| AC-RT-1 | The scorer returns the score and builder listed in `specs/baselines/builder-routing-backtest.md` for each of the six fixture requirement files named in FR-065 | A |
| AC-RT-2 | Each signal in `11` §11.1 is tested at its boundary (Files 3, 4, 6 and 7; Refs 3 and 4; Size 200 and 201; ACs 5 and 6; Gated by each listed path prefix and by Review `human`), and the builder on each side of the cut-off (scores 4 and 5) | A |
| AC-RT-3 | The report's verdict is tested at each threshold in `11` §11.4: below the minimum task count, exactly at the average limit, just over it, needs-human on exactly 1 task in 3, and just over that; `backfill` rows never count toward a verdict | A |
| AC-RT-4 | Both scripts print the same bytes for the same input and use no clock | A |
| AC-RT-5 | `retro:check` reports a gap for each case in `11` §12.6: a merged or provisional task with no task-log row, one with no ledger row, a task-log row for a task that is not merged or provisional, a task with 2 or more rounds and no rework notes, and a blank cell | A |
| AC-RT-6 | `retro:check` prints nothing and exits 0 on a complete fixture; on an incomplete one it prints the gaps sorted by task ID, one per line, exits 1, and prints the same bytes on a second run | A |

## 2. Pipeline gates (every PR)

| Gate | Command or job | Pass condition |
|---|---|---|
| Lint and typecheck | `npm run lint`, `npm run typecheck` | Zero errors |
| Schemas and snapshot up to date | `npm run schemas:check`, `npm run snapshot:check` | Exit 0 |
| Unit, contract, data tests and deterministic evals | `npm test` | All pass |
| Mutation testing | `npm run mutate:changed` | 70% or higher over changed `src` files; skipped when none changed |
| LLM-judged evals | `evals-llm` job | No hard fails; run score not below baseline minus 0.3 (`03` §5) |
| Visual and accessibility | `visual` job | Screenshots match; no serious or critical axe violations; no console errors |
| Baseline guard | `baseline-guard` job | `10` §6 rules hold |
| Security | `security` job, CodeQL default setup | No high or critical advisory in production dependencies; gitleaks finds nothing; CodeQL has no new alerts |
| Node 24 compatibility | `node-24` job | Unit and contract tests pass |
| Dependencies | Dependabot | Enabled; its PRs pass these same gates |

## 3. Workflow rules

1. The builder prompt states up front that Stryker will mutate the changed code and weak tests fail the PR.
2. A requirement that changes a screen on purpose names the screenshots it changes; its PR declares them in `Visual-Changes` and they are regenerated only by the baseline workflow (`10` §6).
3. Four review rounds at most, then `needs-human`. A `REQUEST_CHANGES` in rounds 1 to 3 gets a fix round, whatever its markers; the fixes after rounds 2 and 3 are made by Opus (`12` ADR-33). `NEEDS_HUMAN` escalates in any round.
4. Agents merge to `integration` only; `main` needs Justin's approval.
5. A task's PR changes only what its requirement needs, plus its `PROGRESS.md` entry (`11` §10).

## 4. Definition of done (per task)

- Every AC the requirement cites has a test named with the AC ID that would fail if the behavior broke. That is settled by **break checks**, not by opinion:
  - A criterion is a list of **statements**: each value, element, attribute, relation ("inside", "on", "of") and condition its text names, read together with the spec sentence it cites. Where the spec sentence says more than the criterion, the spec sentence counts.
  - A **break** changes the code or data so that one statement is false. Each statement has at least one break that makes its test fail.
  - The builder makes each break, sees the test fail, undoes it, and lists it in the PR's Break checks table.
  - A test gap blocks the PR only when the reviewer names the statement and a break of it that they ran and the test passed. Anything else about tests is a note, and notes never block.
- All gates in §2 are green on the PR.
- The PR template is filled in, including the AC-to-test table.
- The reviewer agent returned APPROVE.
- `PROGRESS.md` has the task's status and a three-line log entry.
