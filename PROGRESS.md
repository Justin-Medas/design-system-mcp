# Progress

## Tasks
| ID | Title | Track | Status | Depends on | Review | PR | Rounds |
|----|-------|-------|--------|------------|--------|----|--------|
| FR-001 | Package, TypeScript, lint and test tooling | A | merged | none | agent | #9 | 1 |
| FR-002 | Mutation testing and baseline guard scripts | A | merged | FR-001 | agent | #16 | 2 |
| FR-003 | Logger and configuration | A | merged | FR-001 | agent | #17 | 2 |
| FR-004 | Text normalization and did-you-mean | A | merged | FR-001 | agent | #13 | 2 |
| FR-005 | Data schemas and JSON Schema generation | A | merged | FR-001 | agent | #10 | 2 |
| FR-006 | TypeScript sandbox helper | A | merged | FR-001 | agent | #11 | 2 |
| FR-007 | Example-code check helpers | A | merged | FR-001 | agent | #14 | 2 |
| FR-008 | Component fixtures, part 1 | A | merged | FR-005, FR-006, FR-007 | agent | #18 | 2 |
| FR-009 | Component fixtures, part 2 | A | merged | FR-008 | agent | #19 | 2 |
| FR-010 | Token fixtures | A | merged | FR-005 | agent | #15 | 1 |
| FR-011 | Pattern schema and pattern fixtures | A | merged | FR-004, FR-005, FR-006, FR-007 | agent | #20 | 2 |
| FR-012 | validate_code result schema and code fixtures | A | merged | FR-010 | agent | #46 | 2 |
| FR-013 | Validator parser, AST walker and style-value traversal | A | merged | FR-012 | agent | #57 | n/a |
| FR-014 | Data loader, integrity checks and indexes | A | merged | FR-009, FR-010, FR-011 | agent | #21 | 0 |
| FR-015 | Tool errors and input-error mapping | A | merged | FR-001 | agent | #23 | 2 |
| FR-016 | Server, registry and dispatcher | A | merged | FR-003, FR-014, FR-015 | agent | #33 | 2 |
| FR-017 | stdio entry point | A | merged | FR-016 | agent | #55 | 1 |
| FR-018 | CI workflow and pull request template | A | merged | FR-002, FR-005 | human | #27 | 3 |
| FR-019 | Dependabot, nightly and baseline update workflows | A | merged | FR-001 | human | #32 | 3 |
| FR-020 | Snapshot generator command line | B | merged | FR-014, FR-018 | agent | #74 | 2 |
| FR-021 | Generator: TypeScript program, exports and component fields | B | merged | FR-005, FR-018 | agent | #59 | 1 |
| FR-022 | Generator: props, DOM attribute sets and slots | B | merged | FR-005, FR-018 | agent | #62 | 2 |
| FR-023 | Generator: tokens and token-usage rules | B | merged | FR-005, FR-018 | agent | #75 | 2 |
| FR-024 | Curation: inputs components | B | merged | FR-005, FR-006, FR-007, FR-018 | agent | #76 | 2 |
| FR-025 | Curation: data display components | B | merged | FR-005, FR-006, FR-007, FR-018 | agent | #77 | 2 |
| FR-026 | Curation: feedback and surfaces components | B | merged | FR-005, FR-006, FR-007, FR-018 | agent | #78 | 2 |
| FR-027 | Curation: navigation and layout components | B | merged | FR-005, FR-006, FR-007, FR-018 | agent | #79 | 2 |
| FR-028 | Generate and commit the snapshot | B | merged | FR-020, FR-021, FR-022, FR-023, FR-024, FR-025, FR-026, FR-027, FR-067, FR-068 | agent | #113 | 1 |
| FR-029 | Type parity and token parity | B | merged | FR-028 | agent | #127 | 1 |
| FR-030 | list_components tool | C | merged | FR-004, FR-016, FR-018 | agent | #35 | 2 |
| FR-031 | get_component tool | C | merged | FR-004, FR-016, FR-018 | agent | #40 | 2 |
| FR-032 | get_tokens tool | C | merged | FR-016, FR-018 | agent | #41 | 2 |
| FR-033 | Pattern scoring and ranking | D | merged | FR-004, FR-014, FR-018 | agent | #31 | 2 |
| FR-034 | recommend_pattern tool | D | merged | FR-016, FR-033 | agent | #34 | 2 |
| FR-035 | Pattern: login | D | provisional | FR-028, FR-033, FR-041, FR-042, FR-043, FR-044, FR-045 | human | #114 | 2 |
| FR-036 | Pattern: account overview | D | merged | FR-028, FR-033, FR-041, FR-042, FR-043, FR-044, FR-045 | human | #115 | 2 |
| FR-037 | Pattern: trade entry | D | provisional | FR-028, FR-033, FR-041, FR-042, FR-043, FR-044, FR-045 | human | #117 | 2 |
| FR-038 | Pattern: transaction history | D | merged | FR-028, FR-033, FR-041, FR-042, FR-043, FR-044, FR-045 | human | #118 | 3 |
| FR-039 | Pattern: portfolio dashboard | D | merged | FR-028, FR-033, FR-041, FR-042, FR-043, FR-044, FR-045 | human | #119 | 2 |
| FR-040 | Validator pipeline and bindings | E | merged | FR-013, FR-014, FR-018 | agent | #66 | 2 |
| FR-041 | validate_code tool and unknown-component rule | E | merged | FR-004, FR-016, FR-040 | agent | #67 | 2 |
| FR-042 | unknown-prop and invalid-variant rules | E | merged | FR-004, FR-040 | agent | #68 | 3 |
| FR-043 | hardcoded-color rule | E | merged | FR-040 | agent | #69, #71 | 2 |
| FR-044 | hardcoded-spacing rule | E | merged | FR-040 | agent | #72 | 2 |
| FR-045 | Accessibility rules | E | merged | FR-040 | agent | #73 | 2 |
| FR-046 | Known-good and known-bad fixtures end to end | E | merged | FR-041, FR-042, FR-043, FR-044, FR-045 | agent | #90 | 2 |
| FR-047 | Example app workspace, theme and routing | F | merged | FR-001, FR-018 | agent | #42 | 1 |
| FR-048 | App shell and formatters | F | merged | FR-047 | agent | #43 | 2 |
| FR-049 | Mock API | F | merged | FR-047 | agent | #44 | 1 |
| FR-050 | Login screen | F | merged | FR-048, FR-049 | agent | #80 | 1 |
| FR-051 | Accounts screen | F | merged | FR-048, FR-049 | agent | #81 | 2 |
| FR-052 | Trade screen | F | merged | FR-048, FR-049 | agent | #85 | 3 |
| FR-053 | Transactions screen | F | merged | FR-048, FR-049 | agent | #98 | 2 |
| FR-054 | Dashboard screen | F | merged | FR-048, FR-049 | agent | #99 | 2 |
| FR-055 | Visual and accessibility tests, first baselines and screen validation | F | merged | FR-018, FR-019, FR-028, FR-041, FR-042, FR-043, FR-044, FR-045, FR-050, FR-051, FR-052, FR-053, FR-054 | agent | #128 | 1 |
| FR-056 | stdio contract for all five tools | G | merged | FR-017, FR-030, FR-031, FR-032, FR-034, FR-041 | agent | #92 | 2 |
| FR-057 | Component and fixture examples validate clean | G | merged | FR-028, FR-041, FR-042, FR-043, FR-044, FR-045 | agent | #129 | 2 |
| FR-058 | Deterministic eval suite | G | merged | FR-030, FR-031, FR-032, FR-034, FR-035, FR-036, FR-037, FR-038, FR-039, FR-041, FR-042, FR-043, FR-044, FR-045 | agent | #130 | 2 |
| FR-059 | Pattern-wide ranking and validator performance | G | merged | FR-034, FR-035, FR-036, FR-037, FR-038, FR-039, FR-041, FR-042, FR-043, FR-044, FR-045 | agent | #131 | 1 |
| FR-060 | LLM eval config, cases, prompts and scoring | G | merged | FR-001, FR-018 | agent | #109 | 2 |
| FR-061 | LLM eval build loop | G | merged | FR-006, FR-018 | agent | #89 | 2 |
| FR-062 | LLM eval judge and report | G | merged | FR-060, FR-061 | agent | #124 | 2 |
| FR-063 | First live LLM eval run and baseline | G | todo | FR-035, FR-036, FR-037, FR-038, FR-039, FR-071, FR-072, FR-073 | human | | 0 |
| FR-064 | README and client setup docs | H | merged | FR-030, FR-031, FR-032, FR-034, FR-041 | agent | #93 | 2 |
| FR-065 | Builder routing score and report scripts | A | merged | FR-001 | agent | #49 | 2 |
| FR-066 | Retro records completeness check | A | merged | FR-001 | agent | #53 | 2 |
| FR-067 | Fix: explicit type arguments for generic props types | B | merged | FR-021, FR-022 | agent | #96 | 2 |
| FR-068 | Fix: palette paths may differ between modes | B | merged | FR-014, FR-023, FR-070 | agent | #112 | 1 |
| FR-069 | Fix: nightly mutation report | A | merged | FR-002, FR-019 | human | #111 | 1 |
| FR-070 | Fix: mutation gate fails on the code fixture positions | A | merged | FR-002 | agent | #110 | 1 |
| FR-071 | LLM eval runner and CLI | G | merged | FR-062 | agent | #126 | 2 |
| FR-072 | Fix: login success Alert stays next to field errors | D | provisional | FR-035 | human | #143 | 1 |
| FR-073 | Fix: trade entry rejects a symbol with no quote | D | provisional | FR-037 | human | #144 | 2 |

Status values: todo, in-progress, in-review, provisional, merged, blocked.
A dependency is satisfied by merged or provisional.
In-flight status (in-progress, in-review, blocked) is read from open PRs and labels, not from this file (specs/11 §10).

## Human Review Queue
(Provisional tasks waiting on Justin. He comments /approve or /reject <reason> on the PR.)
- FR-035 (#114): Pattern: login (`data/patterns/login.json`, status `draft`). Check the `exampleCode` and the a11y notes; the error Alert takes focus on every failed sign-in.
- FR-037 (#117): Pattern: trade entry (`data/patterns/trade-entry.json`, status `draft`). Check the `exampleCode` and the a11y notes; validation messages show on touched (blurred) fields, and the success Alert takes focus.
- FR-072 (#143): Fix for FR-035's rejection: `handleSubmit` in the `login` `exampleCode` now calls `setSignedIn(false)` on the validation-error return, so "You are signed in." never shows next to a field error. Check the fix and the new test harness `tests/helpers/render-example.ts`.
- FR-073 (#144): Fix for FR-037's rejection: in the `trade-entry` `exampleCode` a symbol with no mock quote gives "Enter a known symbol" on the Symbol field, so Review order stays disabled, and the estimated total reads `Estimated total: —` while the form is invalid (OQ-23). Check the fix and the render tests.

## Blocked
(Task, reason, and the tasks it holds up.)

## Open Questions
(Questions the builder or planner could not resolve. Justin answers these.)

None.

## Answered Questions

### Raised by the builder
- **OQ-6** (raised by the builder on FR-001, 2026-12-13): `@types/node` is not in the README "Pinned versions" table or in FR-001's dependency list, but `src/version.ts` reads `package.json` with `node:fs`, `src/index.ts` uses `process`, and tests use Node APIs; with `strict` on these do not typecheck without Node types. Options: (a) add `@types/node` (pinned, matching the Node major in `.nvmrc`) as a dev dependency in specs/README.md and FR-001 (spec change; builder recommends this); (b) hand-written ambient Node declarations in the repo (not recommended). Needed before FR-001.
  Note: `@babel/types` 8.1.7 is not on the registry (latest 8.x is 8.1.6); the table already says "the matching 8.x release", so the builder pins 8.1.6 unless Justin says otherwise.
  **Answer (Justin, 2026-12-13):** (a). specs/README.md pins `@types/node` 26.6.12 and `@babel/types` 8.1.6, and FR-001 lists `@types/node`.
- **OQ-7** (raised by the builder on FR-012, 2026-12-13): the code fixtures of specs/06 §12 (`tests/fixtures/code/*.tsx`, exact text required by FR-012 and specs/05 §7.4) fail the lint and typecheck gates, because `eslint.config.js` and `tsconfig.json` (which includes `tests`) cover them: ESLint reports `known-bad.tsx` 1:46 `'Buton'` unused (no-unused-vars) and a parsing error in `parse-error.tsx` 1:33; tsc reports `parse-error.tsx(1,34)` TS17002. These files are deliberately bad input. Options: (a) add `tests/fixtures/code/**` to the ESLint ignores and exclude it in `tsconfig.json` (a spec note in specs/04 or specs/11 saying so; the builder may not exclude files from a gate on its own); (b) give the fixtures a different extension (conflicts with specs/05 §7.4 and specs/06 §12); (c) another spec change. Needed before FR-012.
  **Answer (Justin, 2026-12-13):** (a). specs/11 §2 now says `eslint.config.js` ignores `tests/fixtures/code/**` and `tsconfig.json` excludes `tests/fixtures/code`, as the only approved, narrow exclusion from the lint and typecheck gates (not a gate weakening); specs/04 §3 points to it. FR-012's Scope now lists both files, changed from FR-001's config on `integration`.
- **OQ-8** (raised by the builder on FR-016, 2026-12-13): specs/04 §5.3 registers `tools/call` with the server's own request schema so non-object `arguments` get `INVALID_INPUT` with field `(root)`, and says FR-016 stops if the SDK does not allow that. It does not: in SDK 1.32.2, `Server.setRequestHandler` (dist/esm/server/index.js, about lines 95 to 115) wraps every `tools/call` handler with the SDK's own `CallToolRequestSchema` check and throws McpError -32602 "Invalid tools/call request" before the handler runs, so FR-016-3 fails (AC-SRV-5, AC-SRV-7, FR-016-1, FR-016-2 and FR-016-4 pass). Options: (a) register through the base `Protocol.prototype.setRequestHandler` with the custom schema (works in the builder's test, but relies on SDK internals and may break on upgrade); (b) accept the SDK's -32602 for non-object arguments and change specs/01 §3.2, specs/04 §5.3 and FR-016-3; (c) change the SDK version (dependency change). Needed before FR-016.
  **Answer (Justin, 2026-12-13):** (a). specs/04 §5.3 now registers `tools/call` with `Protocol.prototype.setRequestHandler.call(server, CallRequestSchema, dispatch)`, bypassing `Server.setRequestHandler`, so non-object `arguments` get `INVALID_INPUT` with field `(root)`. New specs/12 ADR-25: the SDK stays exact-pinned at 1.32.2, and any SDK upgrade must re-run and pass AC-SRV-5, AC-SRV-7 and FR-016-3. FR-016's Scope now gives the builder this approach.
- **OQ-9** (raised by the builder on FR-013, 2026-12-13): `origin/task/FR-013-validator-parser-walker-style` already has a commit with no PR (2fb8fbc, claude[bot], 2026-12-13 20:17 UTC, from an earlier run that stopped). It adds 442 lines in 6 files (`src/validate/parse.ts`, `walk.ts`, `style.ts` and their tests), against the requirement's Size of ~230 and the ~300-line limit (CLAUDE.md rule 5). It is cut from FR-012 (513d3c5) and is behind `integration`. The builder did not run the gates on it or change it. Options: (a) keep the commit, rebase it and send it to review with an exception to the size limit; (b) delete the branch and have a builder redo FR-013 from `integration` within the size; (c) split FR-013 (for example, style traversal into its own task; spec change). Needed before FR-013.
  **Answer (Justin, 2026-12-13):** (a). Keep 2fb8fbc: `integration` is merged into the branch (a merge, not a rebase, so nothing is force-pushed), the gates ran locally, and the work goes to review as PR #57. The ~300-line limit is waived for FR-013 only: 298 of the 442 lines are the tests FR-013-1 to FR-013-4 call for, and the source is 144 lines. CI, mutation testing and review apply as usual; the size rule stays for every other task.
- **OQ-10** (raised by the builder on FR-020, 2026-12-13): the builder stopped before opening a PR because the diff is 461 added lines (`scripts/snapshot/cli.ts` 188, `tests/unit/scripts/generator-cli.test.ts` 272, plus a stray `example-app/tsconfig.tsbuildinfo`), against the requirement's Size of ~200 and the ~300-line limit (CLAUDE.md rule 5). The work is pushed on `task/FR-020-generator-cli` (e60405e) with lint, typecheck and `npm test` green. This is the second size stop of the run (see OQ-9); merged tasks have gone over 300 before (FR-030 505, FR-034 468, mostly tests). Options: (a) accept PRs over ~300 lines when the excess is tests, and the loop opens the PR from the branch for review; (b) the builder trims the tests to fit; (c) split FR-020 (spec change). The builder also notes that `mutate:changed` covers only `src/` (specs/11 §5), so `scripts/` code gets no mutation score; this is as specified. Needed before FR-020.
  **Answer (Justin, 2026-12-13):** (a), as a rule rather than a one-off. The ~300-line size now counts source only: tests, test fixtures, lockfiles and generated files do not count (specs/12 ADR-30, CLAUDE.md rule 5), so FR-020's 188 lines of source fit. A builder that finds a task branch pushed with no PR now continues from it (ADR-31), so the next builder on FR-020 picks up `task/FR-020-generator-cli` (e60405e), merges `integration` in, removes the stray `example-app/tsconfig.tsbuildinfo` (now in `.gitignore`) and opens the PR. `scripts/` getting no mutation score is as specified (specs/11 §5).
- **OQ-11** (raised by the reviewer on FR-022, round 1, 2026-12-13): slot `description` limits conflict. specs/08 §4.7 says slot descriptions follow "same rules as §4.5", a 500-character cut, but specs/05 §1.3 limits Slot `description` to 0 to 300 characters, and the Slot schema (`src/data/schemas.ts`, `schemas/components.schema.json`) already enforces 300. A 301 to 500 character description would follow 08 and fail the 05 schema. No MUI 9.6.0 slot description is over 219 characters (165 slots on 48 components), so today's data is the same either way. Options: (a) specs/08 §4.7 cuts slot descriptions at 300 (299 plus `…`); (b) specs/05 §1.3 and the Slot schema allow 500. Needed before FR-022 merges.
  **Answer (Justin, 2026-12-13):** (a). specs/08 §4.7 now cuts slot descriptions at 300 characters (299 plus `…`), the specs/05 §1.3 limit; specs/05 and the schema are unchanged. FR-022-5 now states the cut, and FR-022's extractor applies it in PR #62.
- **OQ-12** (raised by the orchestrator on FR-043, 2026-12-14): Justin merged #69 at 04:36 UTC while the round 1 REQUEST_CHANGES fixes were still open, so `integration` has FR-043 without them. A builder applied all five fixes afterwards on `task/FR-043-hardcoded-color` (8c9d605: conditional, logical and array literals in `sx`/`style` per specs/06 §8.1 item 1, the mutant-killing tests, the `buildPatternTerms` revert; lint, typecheck, 458 tests, mutation 83.75%). Fix 1 is a spec-match bug: `<Box sx={{ color: dark ? '#fff' : '#000' }} />` reports nothing on `integration`. Options: (a) the loop opens a follow-up PR from that branch into `integration` and reviews it as FR-043 round 2; (b) the planner writes a fix task; (c) drop the fixes. The branch is kept until answered. FR-046 (end-to-end fixtures) may hit the gap.
  **Answer (Justin, 2026-12-14):** (a). The merge was premature. Justin's session cherry-picked 8c9d605 onto `integration` as #71 and replaced its new `styleLiterals` helper with a `forEachStyleValue` visitor (an unreachable `JSXExpressionContainer` case and a duplicated literal check left 6 mutants alive), with tests for a template literal in `sx`, an array hole and a literal on the left of `||`. The reviewer approved #71 as FR-043 round 2. `task/FR-043-hardcoded-color` is no longer needed.
- **OQ-13** (raised by the builder on FR-028, 2026-12-14): `npm run snapshot` cannot write `data/` because Autocomplete gets no props. `scripts/snapshot/program.ts:44` (FR-021) writes `export type __Props_<N> = <N>Props;` for every curated component, as specs/08 §3 shows. In MUI 9.6.0 `AutocompleteProps<Value, Multiple, DisableClearable, FreeSolo, ...>` (`node_modules/@mui/material/Autocomplete/Autocomplete.d.ts:159`) has four type parameters with no defaults, so the bare alias is an error type, `extractProps` returns `[]`, and the output fails the schema (`components.3.props: Too small: expected array to have >=1 items`). The other 67 components extract props. FR-021's problem check did not catch it. Options: (a) specs/08 §3 gives generic props types explicit type arguments (for example `AutocompleteProps<unknown, boolean | undefined, boolean | undefined, boolean | undefined>`), with a fix task for FR-021's `program.ts`, and FR-021 reports a props type that resolves to an error type as a problem; (b) drop Autocomplete from the curated list (specs/08 §2 needs this question to be answered). The builder discarded its local work (`scripts/generate-snapshot.ts`, about 90 lines, and the `snapshot` and `snapshot:check` scripts) and pushed nothing. Needed before FR-028.
  **Answer (Justin, 2026-12-15):** (a). specs/08 §3 now gives a props type whose type parameters have no defaults explicit type arguments, in a table with one row: `AutocompleteProps<unknown, boolean | undefined, boolean | undefined, boolean | undefined>`. specs/08 §2 adds a third problem, `'<Name>Props' does not resolve to a type`, reported when the entry file has a semantic diagnostic on a `__Props_<Name>` line. Fix task FR-067 changes FR-021's `program.ts`, and FR-028 now depends on it. Checked on `integration` (2026-12-15): with those arguments Autocomplete extracts 67 props and 8 slots, all valid against the schema, and the entry file for all 68 curated components has no diagnostics; without them the only diagnostic is TS2707 on Autocomplete.
- **OQ-14** (raised by the builder on FR-053, 2026-12-14): FR-053-1 and specs/09 §2.4 need a Category (Chip) column on the Transactions screen, but the `Transaction` type in specs/10 §3 and `example-app/src/api.ts` (FR-049) is `{ id, date, description, amount }`, and `example-app/src/mocks/data.ts` has no category. FR-053's Scope lists only `TransactionsScreen.tsx` and `tests/transactions.spec.ts`. Options: (a) add `category` to `Transaction` in specs/10 §3, `api.ts` and the mock rows, and add those files to FR-053's Scope (builder recommends this); (b) derive the category in the screen from the description with a fixed map (invents a mapping no spec gives); (c) a fixed placeholder Chip such as "Uncategorized". Also unspecified: the text of the visible result count (builder proposes "N transactions") and the Amount sign format (builder proposes `formatCurrency`, giving "-$5.00"). The builder pushed nothing. Needed before FR-053.
  **Answer (Justin, 2026-12-15):** (a), plus the builder's proposals for the smaller gaps. specs/10 §3 adds `category` to `Transaction`, set by merchant (Dining, Groceries, Transport, Utilities, Shopping, Entertainment). FR-053's Scope now includes `api.ts`, `mocks/data.ts` and `tests/api.spec.ts`, with a new FR-053-4. The result count reads `<total> transactions` (`1 transaction` for one), and amounts use `formatCurrency` (`-$5.00`).
- **OQ-15** (raised by the builder on FR-054, 2026-12-14): two gaps between FR-054 and the merged data. (1) FR-054-2 and specs/09 §2.5 need a per-holding "Day change" column, but `Holding` in `example-app/src/api.ts` (FR-049) is `{ symbol, name, quantity, price, value }` and the mock holdings have no day change (specs/10 §3 gives day change only for the whole portfolio). Options: (a) add `dayChange` to `Holding` in specs/10 §3, `api.ts` and `mocks/data.ts`, and add those files to FR-054's Scope; (b) show an em dash in that column; (c) drop the column from specs/09 §2.5 and FR-054-2. (2) FR-054-3 and specs/09 §2.5 want one LinearProgress per asset class (`aria-valuetext` such as `Stocks 62%`), but `allocation` in the mock data is keyed by ticker (ACME 32%, GLBX 12%, ...). Options: (a) label the bars by the allocation `label` as given (tickers) and change the example in FR-054-3 (builder's choice); (b) change the mock allocation to asset classes. Also unspecified: the sign format for FR-054-1 (builder proposes a leading "+" for gains, "-" for losses, ArrowUpward/ArrowDownward with `aria-hidden`). The builder pushed nothing. Needed before FR-054.
  **Answer (Justin, 2026-12-15):** (1) (a): specs/10 §3 adds `dayChange` to `Holding`, with values for the six holdings that add up to the portfolio's 215.40. (2) Allocation by asset class, as specs/09 §2.5 says. All six mock holdings were company stocks, which would have made a single `Stocks 100%` bar, so Justin chose (in a follow-up the same day) to make two holdings funds: GLBX becomes `Globex Bond Fund` and NOVA `Nova Realty Trust`, and the allocation is `Stocks` 0.76, `Bonds` 0.12, `Real estate` 0.12. Tickers, quantities, prices, values and totals are unchanged. FR-054's Scope now includes `api.ts`, `mocks/data.ts` and `tests/api.spec.ts` (FR-049's check that allocation labels equal the tickers is replaced by a new FR-054-4). The builder's sign format is adopted: `+` for gains, `-` for losses, ArrowUpward or ArrowDownward with `aria-hidden`.
- **OQ-16** (raised by the builder on FR-060, 2026-12-14): FR-060 puts in `evals/llm/config.json` "the price table that specs/03 §3.7 uses", but specs/03 §3.7 gives no prices. The only prices in the specs are in specs/12 ADR-23 (Haiku 5.5 $0.10 / $0.50, Sonnet 5.5 $2 / $10 per million input / output tokens). There is no price for Opus 5.5 (the judge) and none for cache reads or writes, and the builder must not invent prices. Options: (a) Justin gives the Sonnet 5.5, Opus 5.5 and cache prices in specs/03 §3.7; (b) leave the price table out of FR-060 and add it with the task that reports cost (FR-062); (c) ship the table with the models listed and prices `null`, so the report says `not measured`. The builder pushed nothing. Needed before FR-060.
  **Answer (Justin, 2026-12-15):** (c). specs/03 §3.7 defines `prices` in `config.json`: one entry per model (Sonnet 5.5 builder, Opus 5.5 judge) with `input`, `output`, `cacheRead` and `cacheWrite` in dollars per million tokens, all `null` until Justin gives prices in a `spec-change` PR. While a price the run used is `null`, the report says `Estimated cost: not measured`. FR-060, FR-062-2 and FR-063 updated to match.
- **OQ-18** (raised by the builder on FR-028, 2026-12-15): `npm run snapshot` exits 2 with `tokens.json: modes.light.palette: I-6 "palette.text.icon" is in dark but not in light`. specs/08 §5 flattens every string or number leaf of `theme.palette`. In MUI 9.6.0 only the dark theme's `palette.text` has `icon` (`rgba(255, 255, 255, 0.5)`), but specs/05 §6 rule I-6 requires light and dark to have the same paths in every group. This is the only difference across the six groups (orchestrator checked: light text keys `primary, secondary, disabled`; dark adds `icon`). Options: (a) add `palette.text.icon` to the specs/08 §5 skip list next to `mode`, `contrastThreshold` and `tonalOffset`, with a small fix task for `scripts/snapshot/tokens.ts`; (b) relax I-6 so paths may differ between modes; (c) have the generator give light a `palette.text.icon` value (not recommended: it invents a value).
  **Answer (Justin, 2026-12-29):** (b). specs/05 §6 rule I-6 now lets a `palette` path be in one mode only. The session that applied the answer kept the rule for the other five groups, because AC-GT-4 and specs/01 §6 already say that only `palette` differs between modes. Fix task FR-068 changes FR-014's check in `src/data/load.ts` and adds a usage rule for `palette.text.icon`, and FR-028 now depends on it. Checked on `integration` (2026-12-29) with the generator wired together in a scratch copy and I-6 relaxed this way: all 68 components generate, `--check` finds no difference, `data/` loads, all 68 component examples typecheck, and `palette.text.icon` is the only path that differs between modes.
- **OQ-19** (raised by the builder on FR-060, 2026-12-15): FR-060 creates `evals/llm/prompts/judge-system.md` and `evals/llm/rubric.md` ("the specs/03 §3.6 anchors in full"), but (1) specs/03 §3.5 only names the judge system prompt file and gives no text for it, and (2) specs/03 §3.6 gives anchors only for scores 5, 3 and 1, so the rubric cannot state levels 4 and 2 "in full". Options: (a) a `spec-change` PR that adds the judge system prompt text to §3.5 and the level 4 and 2 anchors (or a rule such as "between the neighbouring anchors") to §3.6; (b) let the builder write the judge prompt and state 4 and 2 as "between the anchors above and below", for review as usual. The builder also asks to confirm two scoring details it would otherwise take as defaults: scores are compared unrounded (two decimals only in the report), and the median of an even number of runs is the mean of the two middle values.
  **Answer (Justin, 2026-12-30):** (a). At his request his session drafted the texts; merging the PR approves them. specs/03 §3.5 now has the exact judge system prompt, and §3.6 the exact rubric, with all five levels for each criterion. Justin confirmed (2026-12-30) that handwritten font weights count as literals under `tokens`. The builder's two scoring defaults stand: scores are stored and compared unrounded, and an even number of runs takes the mean of the two middle scores. Two additions: a score exactly at the limit passes (specs/03 §5, tolerance 1e-9), and a judge run with no usable result is retried once, then the case is `inconclusive` (§3.5), with one message for every inconclusive case (§5). FR-060 and FR-062 say the same.
- **OQ-20** (raised by the builder on FR-062, 2026-12-31): the FR-062 source change is about 588 lines (`evals/llm/judge.ts` 129, `evals/llm/run.ts` 458, `package.json` 1) against the requirement's ~300 and the CLAUDE.md rule 5 limit; tests (542 lines) are not counted. Options: (a) allow a larger source diff for FR-062; (b) split it, for example FR-062a `judge.ts` plus the result-file and report helpers, and FR-062b the `run.ts` CLI and `main` (the builder recommends this); (c) accept that `run.ts` grows. The work so far (lint, typecheck and `npm test` pass) is pushed to `task/FR-062-llm-eval-judge-and-runner` (commit eca0125) with no PR. Needed before FR-062, which holds up FR-063.
  **Answer (planner, 2026-12-31):** (b), the builder's split, under specs/12 ADR-34 (a delivery-only question: no criterion, spec, gate, cost or user-visible behavior changes). FR-062 (judge and report) keeps the judge, `evals/llm/report.ts` (result types, cost estimate, Markdown report), the AC-EVAL-2 judge cases and FR-062-2, and continues `task/FR-062-llm-eval-judge-and-runner` (eca0125), taking `run.ts`, its tests and the `eval:llm` script off that branch. New FR-071 (runner and CLI) takes `evals/llm/run.ts`, the `eval:llm` script, the AC-EVAL-2 result file shape case and FR-062-1 word for word (ID kept, so the test names on the branch still match), on a new branch from `integration` that may reuse eca0125. FR-071 depends on FR-062, and FR-063 now depends on FR-071 instead of FR-062. Chosen over (a) and (c) because both parts fit near ~300 lines of source and the cut follows the module line the builder already drew (pure helpers vs the CLI that touches files and process).
- **OQ-21** (raised by the builder on FR-029, 2026-12-31): AC-GEN-2 (specs/02, copied into FR-029) asserts `Exclude<NonNullable<CProps['p']>, <values union>>` is `never`, but specs/08 §4.4 leaves a `false` member out of `values`. `NonNullable` does not remove `false`, so Dialog `maxWidth` (`'xs'|'sm'|'md'|'lg'|'xl'|false`) leaves `false` and tsc fails; the other six components pass. Decision: how should the AC-GEN-2 check treat a `false` member that §4.4 leaves out of `values`? Options: (1) amend AC-GEN-2 in a `spec-change` PR to `Exclude<NonNullable<CProps['p']>, <values union> | false>` is `never` (optionally also asserting `false` extends `CProps['p']` when the snapshot `type` contains `false`); (2) change specs/08 §4.4 so the generator adds `false` to `values`, which contradicts §4.4's example and changes the snapshot output. Recommendation (builder and planner): option 1. Nothing is committed or pushed for FR-029. Needed before FR-029.
  **Answer (Justin, 2026-12-31):** option 1, in a tighter form. AC-GEN-2 adds `| false` to the values union only for a prop whose snapshot `type` has a `false` member, so a `false` the snapshot does not record still fails. Checked on the seven components against MUI 9.6.0: only Dialog `maxWidth` needs it, the file typechecks with it, and leaving a value out of Dialog `maxWidth` or Button `size` still fails. specs/08 §4.4 and the snapshot do not change.
- **OQ-17** (raised by the orchestrator at the first routing checkpoint, 2026-12-14): `npm run routing:report` over 24 `routed` rows gives `adjust` for both groups (specs/11 §11.4). Score 5 to 10 (Sonnet): 6 tasks, average 1.83 rounds (baseline 2.50), 2 needs-human (FR-065, FR-022). Score 1 to 4 (Haiku): 18 tasks, average 2.00 rounds (baseline 1.82), 4 needs-human (FR-042, FR-045, FR-024, FR-052). Average rounds meet both thresholds (2.0 and 2.4), so each verdict comes only from the "no needs-human" condition. Options: (a) keep the routing as is and loosen the needs-human condition (for example, allow some needs-human tasks per group) in a `spec-change` PR; (b) move the score cut-off or move more tasks to Sonnet; (c) no change. The orchestrator does not change routing itself.
  **Answer (Justin, 2026-12-31):** (a), with OQ-22. A group keeps its routing when needs-human is on at most 1 task in 3 and its average rounds are within the limit (specs/11 §11.4, `scripts/routing-report.mjs`). The routing itself does not change.
- **OQ-22** (raised by the orchestrator at the second routing checkpoint, 2026-12-31): `npm run routing:report` over 44 `routed` rows (43 with a round count) again gives `adjust` for both groups (specs/11 §11.4). Score 5 to 10 (Sonnet): 13 tasks, average 1.85 rounds (baseline 2.50), 4 needs-human (FR-065, FR-022, FR-069, FR-038). Score 1 to 4 (Haiku): 30 tasks, average 1.87 rounds (baseline 1.82), 4 needs-human (FR-042, FR-045, FR-024, FR-052). As at OQ-17, average rounds meet both thresholds, so each verdict comes only from the "no needs-human" condition; no Haiku task has needed a human since FR-052. The options are those of OQ-17: (a) loosen the needs-human condition in a `spec-change` PR; (b) move the score cut-off or more tasks to Sonnet; (c) no change. The orchestrator does not change routing itself.
  **Answer (Justin, 2026-12-31):** (a). A group keeps its routing when needs-human is on at most 1 task in 3 and its average rounds are within the limit (specs/11 §11.4, `scripts/routing-report.mjs`). The routing itself does not change.
- **OQ-23** (raised by the planner on FR-073, 2026-12-31): Justin's rejection of FR-037 names the `$0.00` estimated total as part of the problem, but specs/09 §2.3 only asks for "an estimated total line" and says nothing of what it shows while the form is invalid. Today the pattern shows `Estimated total: $0.00` for any invalid form. Options: (a) keep that (default; FR-073 then only blocks the review step); (b) show the line only when the form is valid; (c) show a placeholder such as an em dash while the form is invalid. (b) and (c) change what a user of the pattern sees, so they need a criterion in FR-073 or a later fix task. FR-073 does not wait on this answer.
  **Answer (Justin, 2027-01-02):** (c). The line reads `Estimated total: —` while the form is invalid, because `$0.00` looks like a real price and hiding the line makes the layout jump. specs/09 §2.3 says so, and FR-073-6 tests it. Note from the session that applied it: the example app's Trade screen stays as it is, because it already shows words (`not available`, `Market price at execution`) and never `$0.00` for an invalid form.

### From specs/12 §3 (Justin, 2026-12-12: keep every default)
- **OQ-1** (specs/12 §3): The plan names the repo `design-system-mcp`; this folder is `ui-component-mcp`. Which name for the GitHub repo and the server? Default: `design-system-mcp`. (Planner note: the GitHub repository is already named `design-system-mcp`, and FR-001 and FR-016 use that name.)
- **OQ-2** (specs/12 §3, specs/03 §4): LLM evals cost real money on each qualifying PR. Keep them on PRs after seeing the first run's cost, or move them to nightly only? Default: PRs touching relevant paths, plus nightly. (FR-063's PR reports the first run's cost.)
- **OQ-3** (specs/12 §3): License for the repo? Default: MIT. (FR-001 adds `LICENSE`; FR-064 states it.)
- **OQ-4** (specs/12 §3): Publish to npm later so users can run `npx design-system-mcp`? Default: not in v1.
- **OQ-5** (specs/12 §3, specs/03 §3.2): Should the eval builder model be Opus 5.5 instead of Sonnet 5.5? Default: Sonnet 5.5.

### Raised by the planner (2026-12-12), answered by Justin the same day

Also: SDK 1.32.2 answers non-object `arguments` with JSON-RPC error -32603 before any handler runs. specs/04 §5.3 now registers `tools/call` with the server's own request schema, so such arguments get `INVALID_INPUT` with field `(root)`; FR-016 stops and reports if the SDK does not allow that.
- **PQ-1** Fixture JSON formatting vs the 300-line task size (specs/05 intro and §7; planner size rule). specs/05 asks for 2-space JSON, so fully expanded fixtures would take about 600 lines for the 13 fixture components. Options: (a) 2-space indent, with each Prop, Token, Slot and Example object on one line, and the component fixture split across FR-008 and FR-009 (the plan assumes this); (b) fully expanded JSON split into about four fixture tasks. Needed before FR-008. **Answer (Justin, 2026-12-12):** (a). specs/05 now allows one object per line in hand-written fixtures.
- **PQ-2** The `typecheck` script of specs/11 §1 (`... && npm run typecheck -w example-app --if-present`) fails while `example-app/` does not exist: npm 11.19.1 exits 1 with "No workspaces found" even with `--if-present` (checked in a scratch project). specs/11 §1, specs/04 §3. Options: (a) FR-001 uses only `tsc -p tsconfig.json --noEmit` with no `workspaces` field, and FR-047 adds both (the plan assumes this); (b) FR-001 adds a stub `example-app/package.json`, which ends the visual job's bootstrapping early (specs/11 §3); (c) change specs/11 §1. Needed before FR-001. **Answer (Justin, 2026-12-12):** (a). specs/11 §1 now says so.
- **PQ-3** No task depends on the CI task FR-018, so the orchestrator (run-next-task step 3.1, lowest ready ID) may build it only after other ready Track A tasks, and tracks B to H may start before CI exists. Options: (a) leave as is (the plan assumes this); (b) add FR-018 to the dependencies of the first task of each of tracks B to H (FR-020 to FR-027, FR-030 to FR-033, FR-040, FR-047, FR-060, FR-061), which does not lengthen any chain; (c) an orchestrator rule that Track A finishes first. Code-owned path (.claude/) for (c). **Answer (Justin, 2026-12-12):** (b). FR-018 is now a dependency of FR-020 to FR-027, FR-030 to FR-033, FR-040, FR-047, FR-060 and FR-061; no chain got longer. FR-018 writes a workflow file, so it needs a local run.
- **PQ-4** AC-CI-1 asks for a failing run for every gate of specs/02 §2, but when FR-018 lands the snapshot, visual and LLM eval gates run in bootstrapping mode (specs/11 §3), and Dependabot and CodeQL are not run-based (specs/02 §1.12, §2). Options: (a) FR-018 shows failing and passing runs for the gates that have inputs and lists the others; FR-028, FR-055 and FR-062 show the first enforced runs (the plan assumes this); (b) defer AC-CI-1 to a task after FR-062. **Answer (Justin, 2026-12-12):** (a). specs/02 AC-CI-1 now says so.
- **PQ-5** Input schemas in `tools/list`: specs/01 §1 says `z.toJSONSchema(schema, { io: "input" })`, while specs/04 §5.2 says `z.toJSONSchema(input)`. With defaults such as `mode` and `limit` these give different schemas. Options: `io: "input"`, or the default output mode. Needed before FR-016. **Answer (Justin, 2026-12-12):** `io: "input"`. specs/04 §5.2 fixed to match specs/01 §1.
- **PQ-6** The specs/01 §3.2 message template gives `'(root)' must be a object.` for non-object arguments. Options: keep the template output literally, or write "an object". Needed before FR-015. **Answer (Justin, 2026-12-12):** Write "an object". specs/01 §3.2 table updated.
- **PQ-7** `validate_code` trimming (specs/01 §2 rule 2 and §8; specs/06 §1). Trimming string inputs would move every issue position. Options: (a) validate the code as sent, trimming only for the `min_length` check, with `max_bytes` measured on the original; (b) validate the trimmed code. Needed before FR-041. **Answer (Justin, 2026-12-12):** (a). specs/01 §2 rule 2 now says so; FR-041-3 tests it.
- **PQ-8** Spacing rounding of halfway values (specs/06 §9.3, "round to the nearest 0.5"): 10px is 1.25 and 6px is 0.75. Options: half up (`Math.round(x * 2) / 2`, 1.5 and 1), half to even, or half down. Needed before FR-044. **Answer (Justin, 2026-12-12):** Half up (`Math.round(x * 2) / 2`). specs/06 §9.3 updated; FR-044-3 tests it.
- **PQ-9** AC-GEN-4 expects "the message of 08 §2", but specs/08 §2 gives no message text. Options: (a) add the exact text to specs/08 §2; (b) the test checks exit code 1, that nothing is written, and that stderr names the curation file and the component. Needed before FR-021 and FR-028. **Answer (Justin, 2026-12-12):** (a). The exact lines are now in specs/08 §2.
- **PQ-10** IconButton `edge`: the fixture table in specs/05 §7.1 lists `values: ["end", "start"]`, but MUI declares `edge?: 'start' | 'end' | false` (in v5 to v7; the builder should confirm for 9.6.0), and the boolean member makes the union open under specs/08 §4.4, so the generator would give no `values`. Options: (a) keep the fixture values (fixture and snapshot differ); (b) remove `values` from the fixture; (c) change specs/08 §4.4 to ignore `false` in unions. The plan: FR-008 follows specs/05 §7.1, and FR-022-2 skips `edge`. Needed before FR-022. **Answer (Justin, 2026-12-12):** (c). specs/08 §4.4 ignores a `false` member; FR-022-2 now covers `edge`.
- **PQ-11** `get_component` NOT_FOUND details (specs/01 §5): is `<input>` in the message the trimmed raw input (`<Buton />`) or the stripped name (`Buton`)? Is the exports check for uncurated names case-insensitive, and is `<Name>` written in the export's spelling? Needed before FR-031. **Answer (Justin, 2026-12-12):** The name after the matching steps (`Buton`). The exports check is case-insensitive and quotes the export's spelling. specs/01 §5 updated.
- **PQ-12** Test locations for the example app (specs/02 §1.10 names none; specs/04 §9; specs/10 §1). The plan assumes: AC-APP-1 and AC-APP-5 in `tests/data/example-app.test.ts`; AC-APP-2 and AC-APP-3 in `example-app/tests/visual.spec.ts`; AC-APP-4 in `example-app/tests/a11y.spec.ts`; AC-APP-6 and per-screen behavior in more Playwright specs (`api.spec.ts`, `<screen>.spec.ts`, `routing.spec.ts`, `shell.spec.ts`); formatters in `tests/unit/example-app/format.test.ts`. Other options: test the MSW handlers with `msw/node` in Vitest, or add a fifth Vitest project. Needed before FR-047. **Answer (Justin, 2026-12-12):** The planner's locations.
- **PQ-13** The dashboard screen inside the shell (specs/10 §2 and §4; specs/09 §2.5): the pattern has its own AppBar and `Container component="main"`, but the shell already provides an AppBar and the `main` landmark, so a literal copy nests two `main` landmarks (an axe finding under AC-APP-4). Options: (a) the screen leaves out the pattern's AppBar and `main`; (b) the screen renders a second AppBar and a non-`main` Container. Needed before FR-054. **Answer (Justin, 2026-12-12):** (a). specs/10 §2 updated.
- **PQ-14** AC-VC-8 is assigned to Track E, but it needs the five pattern examples, and the patterns depend on the validator (specs/02 §1.8; specs/README.md planning notes; specs/09 §3). Also, five concatenated modules cut at 20 KB probably give a parse error (duplicate imports and default exports, a cut in mid-code), which makes the timing trivial. Options: (a) FR-059, after the patterns, with a snippet built to still parse (the plan assumes this); (b) a different realistic snippet in Track E. **Answer (Justin, 2026-12-12):** (a). specs/02 moves AC-VC-8 to Track G with a snippet that parses; FR-059 says how to build it.
- **PQ-15** AC-RP-7 belongs to "the last pattern task" (specs/02 §1.7), but the five pattern tasks run in parallel. Options: (a) FR-059 owns it (the plan assumes this); (b) one pattern task depends on the other four, which makes a chain of 5 after Track A. **Answer (Justin, 2026-12-12):** (a). specs/02 moves AC-RP-7 to Track G.
- **PQ-16** The `evals-llm` job is enforced as soon as `evals/llm/run.ts` exists (specs/11 §3), so every qualifying PR runs a paid live eval, and a hard fail fails the PR, even before the baseline exists (specs/03 §5; OQ-2). Options: (a) FR-062 waits for all tools, the whole validator and the snapshot, but not the patterns (the plan assumes this); (b) keep the job bootstrapped until `specs/baselines/llm-eval-baseline.json` exists (spec change); (c) FR-062 also waits for the patterns, which makes a chain of 5. **Answer (Justin, 2026-12-12):** (b). specs/11 §3 keeps `evals-llm` and the nightly eval bootstrapped until the baseline exists. FR-062 now depends only on FR-060 and FR-061.
- **PQ-17** Visual-Changes PRs and the CI wait (specs/10 §6; .claude/commands/run-next-task.md step 4): the orchestrator waits for CI and counts failures before it adds `update-baselines` in step 4.3. FR-055's PR (the first baselines) fails the visual job until the workflow has run, which can count toward the three-failure escalation. Options: (a) add the label before waiting on CI; (b) do not count visual failures until the baselines are updated. Code-owned path (.claude/). Needed before FR-055. **Answer (Justin, 2026-12-12):** (a). run-next-task now adds the label before it waits on CI.
- **PQ-18** The baseline task FR-063 vs the builder prompt (specs/03 §5): .claude/agents/builder.md forbids running `npm run eval:llm` and touching specs/, and run-next-task never merges `spec-change` PRs, so the task's PROGRESS.md entry is not added at merge time. Options: (a) Justin runs the eval and opens the PR; (b) amend builder.md for this one task; (c) a `workflow_dispatch` job that runs the eval and uploads the baseline as an artifact. Needed before FR-063. **Answer (Justin, 2026-12-12):** (a). Justin runs FR-063 (specs/03 §5); its file has a Runner section and the loop skips it.

## Routing Ledger
(One row per merged task, added with its PROGRESS.md change. Source `backfill` rows are the baseline in specs/baselines/builder-routing-backtest.md. FR-014 has Rounds `n/a`: its PR has no reviewer comment, so reports skip it. Rules: specs/11 §11.)

| ID | PR | Builder | Score | Rounds | Needs human | Source |
|----|----|---------|-------|--------|-------------|--------|
| FR-001 | #9 | sonnet | 3 | 1 | no | backfill |
| FR-002 | #16 | haiku | 6 | 2 | no | backfill |
| FR-003 | #17 | haiku | 1 | 2 | no | backfill |
| FR-004 | #13 | haiku | 2 | 2 | no | backfill |
| FR-005 | #10 | sonnet | 6 | 2 | no | backfill |
| FR-006 | #11 | sonnet | 1 | 2 | no | backfill |
| FR-007 | #14 | haiku | 2 | 2 | no | backfill |
| FR-008 | #18 | haiku | 2 | 2 | no | backfill |
| FR-009 | #19 | haiku | 2 | 2 | no | backfill |
| FR-010 | #15 | haiku | 1 | 1 | no | backfill |
| FR-011 | #20 | haiku | 6 | 2 | no | backfill |
| FR-012 | #46 | haiku | 4 | 2 | no | backfill |
| FR-014 | #21 | haiku | 2 | n/a | no | backfill |
| FR-015 | #23 | haiku | 2 | 2 | no | backfill |
| FR-016 | #33 | haiku | 3 | 2 | no | backfill |
| FR-018 | #27 | haiku | 5 | 3 | no | backfill |
| FR-019 | #32 | haiku | 5 | 3 | no | backfill |
| FR-030 | #35 | haiku | 4 | 2 | no | backfill |
| FR-031 | #40 | haiku | 4 | 2 | no | backfill |
| FR-032 | #41 | haiku | 2 | 2 | no | backfill |
| FR-033 | #31 | haiku | 2 | 2 | no | backfill |
| FR-034 | #34 | haiku | 4 | 2 | no | backfill |
| FR-047 | #42 | haiku | 3 | 1 | no | backfill |
| FR-048 | #43 | haiku | 2 | 2 | no | backfill |
| FR-049 | #44 | haiku | 4 | 1 | no | backfill |
| FR-065 | #49 | sonnet | 7 | 2 | yes | routed |
| FR-066 | #53 | sonnet | 6 | 2 | no | routed |
| FR-017 | #55 | haiku | 2 | 1 | no | routed |
| FR-021 | #59 | sonnet | 5 | 1 | no | routed |
| FR-022 | #62 | sonnet | 6 | 2 | yes | routed |
| FR-013 | #57 | haiku | 2 | n/a | no | routed |
| FR-040 | #66 | haiku | 2 | 2 | no | routed |
| FR-041 | #67 | sonnet | 5 | 2 | no | routed |
| FR-042 | #68 | haiku | 3 | 3 | yes | routed |
| FR-043 | #69, #71 | haiku | 4 | 2 | no | routed |
| FR-044 | #72 | haiku | 3 | 2 | no | routed |
| FR-020 | #74 | haiku | 4 | 2 | no | routed |
| FR-023 | #75 | sonnet | 5 | 2 | no | routed |
| FR-025 | #77 | haiku | 2 | 2 | no | routed |
| FR-026 | #78 | haiku | 2 | 2 | no | routed |
| FR-027 | #79 | haiku | 2 | 2 | no | routed |
| FR-050 | #80 | haiku | 3 | 1 | no | routed |
| FR-045 | #73 | haiku | 3 | 2 | yes | routed |
| FR-024 | #76 | haiku | 2 | 2 | yes | routed |
| FR-051 | #81 | haiku | 2 | 2 | no | routed |
| FR-052 | #85 | haiku | 3 | 3 | yes | routed |
| FR-061 | #89 | haiku | 3 | 2 | no | routed |
| FR-046 | #90 | haiku | 1 | 2 | no | routed |
| FR-056 | #92 | haiku | 2 | 2 | no | routed |
| FR-064 | #93 | haiku | 3 | 2 | no | routed |
| FR-067 | #96 | haiku | 4 | 2 | no | routed |
| FR-053 | #98 | haiku | 4 | 2 | no | routed |
| FR-054 | #99 | haiku | 4 | 2 | no | routed |
| FR-060 | #109 | haiku | 3 | 2 | no | routed |
| FR-070 | #110 | haiku | 1 | 1 | no | routed |
| FR-068 | #112 | haiku | 3 | 1 | no | routed |
| FR-028 | #113 | sonnet | 5 | 1 | no | routed |
| FR-035 | #114 | sonnet | 7 | 2 | no | routed |
| FR-069 | #111 | sonnet | 5 | 1 | yes | routed |
| FR-036 | #115 | sonnet | 7 | 2 | no | routed |
| FR-037 | #117 | sonnet | 7 | 2 | no | routed |
| FR-039 | #119 | sonnet | 7 | 2 | no | routed |
| FR-038 | #118 | sonnet | 7 | 3 | yes | routed |
| FR-062 | #124 | haiku | 3 | 2 | no | routed |
| FR-071 | #126 | haiku | 3 | 2 | no | routed |
| FR-029 | #127 | haiku | 1 | 1 | no | routed |
| FR-057 | #129 | haiku | 2 | 2 | no | routed |
| FR-058 | #130 | haiku | 2 | 2 | no | routed |
| FR-059 | #131 | haiku | 2 | 1 | no | routed |
| FR-055 | #128 | haiku | 2 | 1 | yes | routed |
| FR-072 | #143 | sonnet | 5 | 1 | no | routed |
| FR-073 | #144 | sonnet | 5 | 2 | no | routed |

## Log
(One entry per completed task: date, ID, 3-line summary.)

- 2027-01-02 FR-073 (#144): the `trade-entry` pattern treats a symbol with no mock quote as an error ("Enter a known symbol"), drops the `?? 0` price fallback and keeps Review order disabled.
  While the form is invalid the estimated total reads `Estimated total: —` (OQ-23 (c)); `tests/data/patterns/trade-entry.test.ts` renders `exampleCode` for FR-073-1 to FR-073-6.
  Round 1 asked for exact helperText assertions and a full Break checks table; approved in round 2. Provisional until Justin reviews it (fixes FR-037's rejection).

- 2027-01-02 FR-072 (#143): the `login` pattern's `handleSubmit` clears `signedIn` on the validation-error early return, so the success Alert never shows next to a field error.
  `tests/data/patterns/login.test.ts` adds FR-072-1 and FR-072-2 (every sequence of up to three submits), run through the new test-only harness `tests/helpers/render-example.ts`.
  Approved in review round 1; provisional until Justin reviews it (fixes FR-035's rejection).

- 2026-12-31 FR-055 (#128): `example-app/tests/visual.spec.ts` (AC-APP-2, AC-APP-3: five routes screen-ready with no console errors, six screenshots), `a11y.spec.ts` (AC-APP-4: axe, no serious or critical) and `tests/data/example-app.test.ts` (AC-APP-5: zero validate_code issues on every screen file).
  The first six baselines came from the update-baselines workflow (run 52981176110); the shell's Tabs got `opacity: 1` to pass color-contrast.
  Escalated once because the baseline workflow could not run (fixed in #135); approved in review round 1.

- 2026-12-31 FR-059 (#131): `tests/data/patterns/ranking.test.ts` (AC-RP-7: D-01 to D-04 and D-09 with exact ids and scores; AC-RP-1 extended to every trigger in `data/`) and `tests/data/validate-performance.test.ts` (AC-VC-8).
  The AC-VC-8 snippet is the five pattern examples in one pass (about 25 KB), since five whole examples cannot be cut to 20 KB.
  Approved in round 1; the reviewer added source breaks for AC-RP-1 and AC-VC-8.

- 2026-12-31 FR-058 (#130): `tests/evals/deterministic.test.ts` runs D-01 to D-15 of specs/03 §2 through an SDK Client on InMemoryTransport against `createServer` with the real `data/`.
  D-06 works out the nearest light palette token from `data/tokens.json`; D-13 compares against `createTheme()`.
  Round 1 replaced the Break checks table, whose breaks only edited assertions, with source and data breaks for every statement; the test file did not change.

- 2026-12-31 FR-057 (#129): `tests/data/examples.test.ts` gains the two AC-DATA-5 tests: every component example in `data/` and every fixture pattern `exampleCode` give zero `validate_code` issues.
  All examples were already clean, so no curation or snapshot change was needed.
  Round 1 made the fixture test loop over every loaded pattern, with the id list asserted, instead of a hardcoded list.

- 2026-12-31 FR-029 (#127): `tests/data/type-parity.test.ts` (AC-GEN-2: the seven components typecheck against MUI's prop types through the FR-006 sandbox, with `| false` per the OQ-21 answer, and a made-up prop fails) and `tests/data/token-parity.test.ts` (AC-GEN-3: palette in both modes, spacing and shadows match `createTheme()`).
  The first build stopped on OQ-21; Justin answered it in #125 and this build used the amended AC-GEN-2.
  Approved in round 1; no parity check found a generator defect.

- 2026-12-31 FR-071 (#126): `evals/llm/run.ts` (runner, result files, `--compare`, `--record-baseline`, exit codes 0/1/2) and the `eval:llm` script, built on FR-062's judge and report helpers.
  Round 1 made the baseline test tell case scores from the average, kept the extracted code on inconclusive and hard-fail cases (specs/03 §3.7), printed the inconclusive message and dropped duplicated FR-062-2 tests.
  No paid eval was run; FR-063 records the first live baseline.

- 2026-12-31 FR-062 (#124): `evals/llm/judge.ts` (structured judge call, specs/03 §3.5 message order, one retry then `inconclusive`) and the pure `evals/llm/report.ts` (result types, token totals, estimated cost, Markdown report).
  Continued the eca0125 branch per OQ-20: `run.ts`, its test and the `eval:llm` script came off the branch for FR-071.
  Round 2 made the judge test check the pattern's layout and accessibility notes and the `zodOutputFormat(JudgeResult)` format.

- 2026-12-31 FR-038 (#118): `data/patterns/transaction-history.json` (draft) with the specs/09 §1 name, summary, triggers and keywords, the §2.4 components, and an `exampleCode` with search and date filters, a sortable table, pagination and an empty state that validates clean and typechecks.
  Escalated after round 2 for one half-done test fix; Justin's local session made the FR-038-1 test require the visible `filtered.length` count, and round 3 approved.
  Merged as provisional at Justin's request; waiting on his /approve or /reject.

- 2026-12-31 FR-039 (#119): `data/patterns/dashboard.json` (draft) with the specs/09 §1 name, summary, triggers and keywords, the §2.5 components, and an `exampleCode` with an AppBar, summary cards, a holdings table and an allocation card that validates clean and typechecks.
  Round 2 made the FR-039-1 test check nesting through the AST (AppBar > Toolbar > h1, Allocation Card > LinearProgress, everything else inside `Container component="main"`) and rewrote the PR body from the template.
  Merged as provisional; waiting on Justin's /approve or /reject.

- 2026-12-31 FR-037 (#117): `data/patterns/trade-entry.json` (draft) with the specs/09 §1 name, summary, triggers and keywords, the §2.3 components, and an `exampleCode` with a 2-step Stepper, Buy/Sell toggle, Market/Limit/Stop and a review step that validates clean and typechecks.
  Round 2 gated each field's `error`/`helperText` on a per-field touched state so emptied fields show their message, and tied the price checks to the price TextField.
  Merged as provisional; waiting on Justin's /approve or /reject.

- 2026-12-31 FR-036 (#115): `data/patterns/account-overview.json` (draft) with the specs/09 §1 name, summary, triggers and keywords, the §2.2 components, layout and a11y notes, and an `exampleCode` that validates clean and typechecks.
  Round 2 named the masked number with `role="img"` plus `aria-label` and made the FR-036-1 test check the h2, masked number, Grid/Card nesting and button labels through the AST.
  Merged as provisional; waiting on Justin's /approve or /reject.

- 2026-12-30 FR-069 (#111): `stryker.report.config.mjs` and the nightly `mutate:all` step now match specs/11 §1, §4 and §5; `stryker.config.mjs` and the 70% PR gate are unchanged.
  Built from a local session (the loop cannot push workflow files) and labeled `needs-human` so Justin could review it before merge; not an escalation after failed reviews.
  Approved in round 1 and merged by Justin; recorded by the orchestrator on 2026-12-31.

- 2026-12-30 FR-035 (#114): `data/patterns/login.json` (draft) with the name, summary, triggers, keywords, 11 components, layout and a11y notes, and a `LoginPattern` `exampleCode` that validates clean and typechecks.
  Round 2 replaced the `failed` flag with a failed-attempt counter so the error Alert takes focus on every failed sign-in (specs/09 §2.1).
  Merged as provisional; waiting on Justin's /approve or /reject.

- 2026-12-30 FR-028 (#113): `scripts/generate-snapshot.ts` with the `snapshot` and `snapshot:check` scripts; `data/components.json` (68 components) and `data/tokens.json` are generated from MUI 9.6.0 and committed.
  Fixture curation folders under `tests/fixtures/curation/` cover the unmatched-path error and the no-output-on-failure rule (AC-GEN-1, -4, -5, -6, AC-DATA-3, -4).
  Approved in round 1; `snapshot:check` passes in CI.

- 2026-12-30 FR-068 (#112): the I-6 check in `src/data/load.ts` skips the `palette` group, since MUI 9.6.0 has `palette.text.icon` in dark mode only (OQ-18); the other five groups are still compared both ways.
  `curation/token-usage.json` gets a dark-only `palette.text.icon` rule before `palette.text.*`. The I-6 test now removes a `spacing` path.
  Approved in round 1. The reviewer noted 21 surviving and 10 uncovered mutants in FR-014 code outside this scope (see REPORT.md).

- 2026-12-30 FR-070 (#110): `stryker.config.mjs` sets `disableTypeChecks: false` (specs/11 §5), so Stryker no longer adds `// @ts-nocheck` and shifts the code fixture positions.
  The `mutate:changed` dry run on `src/data/load.ts` now exits 0 instead of failing the AC-VC-1 `known-bad.tsx` test; thresholds and mutate patterns are unchanged.
  `tests/unit/tooling/stryker-config.test.ts` loads the config by dynamic import and pins the three settings. Approved in round 1.

- 2026-12-30 FR-060 (#109): `evals/llm/` gets `config.json` (specs/03 §3.2, all-null `prices`), `cases.json` (J-01 to J-05), and the builder prompt, judge prompt and rubric copied exactly from specs/03 §3.8, §3.5 and §3.6.
  `evals/llm/score.ts` computes medians, case and run scores (hard fails count 0), the two-decimal format, and the specs/03 §5 baseline comparison with its exit codes.
  Round 2 added a test where only a model differs from the baseline, so the comparison can no longer ignore a model change.

- 2026-12-15 FR-054 (#99): the Dashboard screen replaces its placeholder with three summary cards (signed values with arrow icons), a holdings table with a per-holding day change, and asset-class allocation bars.
  `Holding` gets `dayChange`. Per OQ-15, mocks/data.ts adds Globex Bond Fund and Nova Realty Trust and the allocation by asset class. Routing tests now use `toContainText("Dashboard")`.
  One CI failure (exact-text routing assertions). Round 2 made FR-054-1 assert the ArrowUpward icon in each gain card, not just any icon.

- 2026-12-15 FR-053 (#98): the Transactions screen replaces its placeholder: debounced search with a search icon, From and To dates, a sortable Date column, category Chips, signed right-aligned amounts and 10-row pagination.
  `Transaction` gets `category`, and mocks/data.ts gives each merchant its specs/10 §3 category. The empty state and the aria-live result count follow specs/09 §2.4.
  Round 2 moved screen-ready to after the data loads (with Skeletons before it), added CardHeader, stopped the debounce from resetting the page on mount, and pinned the 300 ms debounce with page.clock.

- 2026-12-15 FR-067 (#96): `scripts/snapshot/program.ts` adds the specs/08 §3 type-argument table (Autocomplete) and uses it when it writes each props alias line.
  An alias line with a semantic diagnostic gives the specs/08 §2 problem "does not resolve to a type" and leaves that component out of components and propsTypes.
  Round 2 made FR-067-2 and FR-067-3 build over the real curation: 0 problems and all 68 components with the table, and exactly one problem and the other 67 without it.

- 2026-12-14 FR-064 (#93): README.md keeps Justin's overview and replaces the "under construction" note with requirements (Node 26, at least 24), install and build from a clone (OQ-4), Claude Code and Claude Desktop setup exactly as specs/04 §8, `DS_MCP_DATA_DIR` and `DS_MCP_LOG_LEVEL` with defaults, the specs/11 §1 commands, the example app and a marked demo GIF place.
  `tests/unit/docs/readme.test.ts` checks the setup snippets, the tool table against `tools/list`, and each env variable's table row with its default.
  Round 1 asked for the eight missing specs/11 §1 scripts and for row-anchored default checks; round 2 approved. No src change, so mutation had nothing to mutate.

- 2026-12-14 FR-056 (#92): `tests/contract/stdio.test.ts` adds AC-SRV-1: over stdio the server completes `initialize` (no error, exact `serverInfo`), and `tools/list` returns the five tools in order with exact titles and descriptions, object-root input and output schemas and the annotations of specs/04 §5.1.
  The sample-arguments table now has one valid and one invalid input per tool, so the AC-SRV-4 session makes ten calls and checks every stdout line and the id sequence.
  Round 1 asked for the `initialize` response to be asserted, not discarded; round 2 approved. Test-only PR, so mutation had no changed source to mutate.

- 2026-12-14 FR-046 (#90): `tests/contract/validate-code-fixtures.memory.test.ts` calls `validate_code` through the in-memory MCP client on every `tests/fixtures/code/*.tsx` and compares `structuredContent` with its `.expected.json`.
  AC-VC-1 also checks the exact ordered (rule, line, column) list of known-bad; AC-VC-2 checks known-good; a `readdirSync` test fails if a fixture is added or skipped. No `.expected.json` needed correcting.
  Round 1 asked for `parse-error.tsx` to go through the tool too; round 2 approved. Test-only PR, so mutation had no changed source to mutate.

- 2026-12-14 FR-061 (#89): `evals/llm/builder.ts` runs the LLM eval build loop of specs/03 §3: the server's tools (with `$schema` removed) go to the model, tool results come back as one user message of `tool_result` blocks, and the last tsx block is extracted, written to `.cache/eval-sandbox/<case>/Screen.tsx`, validated and typechecked through the FR-006 sandbox.
  Hard fails `truncated`, `turn-limit`, `no-code`, `validation` and `typecheck` (a missing default export is caught by typechecking a `check.ts` that imports it); a refusal is retried once, then the case is `inconclusive`. `@anthropic-ai/sdk` 1.20.0 is pinned as a devDependency.
  Round 1 asked for a syntax-based default-export check and the per-case sandbox file; round 2 approved. `startServer()` is untested until `data/` exists (FR-062). No mutation score: Stryker covers only root `src/`.

- 2026-12-14 FR-052 (#85): `example-app/src/screens/TradeScreen.tsx` renders the trade pattern of specs/09 §2.3 as a two-step Stepper: Symbol (uppercased), an exclusive "Order side" toggle, Quantity, a Market/Limit/Stop Select and a `$` price field only for Limit and Stop, then a review summary with Edit and Place order, which posts to `/api/orders` and focuses the success Alert.
  `example-app/tests/trade.spec.ts` covers FR-052-1 to FR-052-3, including validation errors and the exact POST bodies of a Market Buy and a Limit Sell.
  CI failed once: the FR-047-1 routing test expected the exact text "Trade", so it now uses `toContainText`. Rounds 1 and 2 asked for tests that bite; escalated after round 2 (reopened Sell finding), which Justin's session fixed in d3e2042; round 3 approved. No mutation score: Stryker covers only root `src/`.

- 2026-12-14 FR-051 (#81): `example-app/src/screens/AccountsScreen.tsx` renders the account overview pattern of specs/09 §2.2: an `h1` "Accounts" with the total balance, and one card per account with the masked number (`Account ending in 1234`), current balance, available balance as secondary text, and "View details" and "Transfer" buttons named with the account.
  Skeletons show while loading; `example-app/tests/accounts.spec.ts` covers FR-051-1 to FR-051-3 (cards, balances by role, button names and navigation, two per row from md).
  CI failed once: the FR-047-1 routing test expected the exact text "Accounts", so it now uses `toContainText`. Round 1 made the tests check each balance by role and the card count, and made the available amount secondary text; round 2 approved. No mutation score: Stryker covers only root `src/`.

- 2026-12-14 FR-045 (#73): `src/validate/rules/a11y-missing-label.ts` reports MUI and intrinsic form controls with no accessible label per specs/06 §10 (the seven label sources of §10.2, with the §10.3 fixes); `a11y-icon-button-label.ts` reports an IconButton with no aria-label, title, MUI Tooltip or text child per specs/06 §11.
  Both join `RULES` and the AC-VC-7 corpus; `a11y-shared.ts` holds the attribute lookup.
  Rounds 1 and 2 asked only for tests that kill surviving mutants. Escalated after round 2; Justin's session applied the round 2 fixes and three more (519e805) and merged it. Mutation 92.31%.

- 2026-12-14 FR-024 (#76): `curation/components.json` gains the 19 inputs entries of specs/08 §3 (Button, Checkbox, FormControlLabel, OutlinedInput, Radio, Select, TextField, ToggleButton, ToggleButtonGroup and the rest), each with a summary, keywords, a11yNotes and examples per specs/08 §6.
  Round 1 replaced keywords that repeat the name and summaries that describe looks; round 2 found one more (ToggleButtonGroup), which round 1 missed.
  Escalated after round 2; Justin's session applied it (053d188), merged `integration` (union of the curation entries, 68 in all) and merged it. No mutation score: no `src/` change.

- 2026-12-14 FR-050 (#80): `example-app/src/screens/LoginScreen.tsx` renders the login pattern of specs/09 §2.1 (Card with an `h1` "Sign in", Email and Password fields, Remember me, submit, Forgot password link), posts to `/api/login` and moves to `#/dashboard` on success.
  On a 401 an Alert with `role="alert"` appears above the fields and takes focus; `example-app/tests/login.spec.ts` covers FR-050-1 to FR-050-3.
  CI failed once: the FR-047-1 and FR-048-1 placeholder tests expected the text "Login", so they now check for "Sign in". Approved in round 1. No mutation score: Stryker covers only root `src/`.

- 2026-12-14 FR-027 (#79): `curation/components.json` gains the 13 navigation and layout entries of specs/08 §3 (Drawer, Link, Menu, MenuItem, Step, StepLabel, Stepper, Tab, Tabs, Box, Container, Grid, Stack), each with a summary, keywords, a11yNotes and one example per specs/08 §6.
  `tests/data/curation/navigation-layout.test.ts` covers FR-027-1 to FR-027-4: names and categories, schema, and examples that typecheck and pass the example checks.
  Round 1 replaced the Step and StepLabel keywords that repeated the name and linked the Tabs example's tabs and panel with id, aria-controls and aria-labelledby; the builder swept all 13 entries. Round 2 approved. No mutation score: no `src/` change.

- 2026-12-14 FR-026 (#78): `curation/components.json` gains the 17 feedback and surfaces entries of specs/08 §3 (Alert, AlertTitle, CircularProgress, LinearProgress, Skeleton, Snackbar, Dialog and its parts, AppBar, Card and its parts, Paper, Toolbar), each with a summary, keywords, a11yNotes and examples per specs/08 §6.
  `tests/data/curation/feedback-surfaces.test.ts` covers FR-026-1 to FR-026-4: names and categories, schema, and examples that typecheck and pass the example checks.
  Round 1 replaced four keywords that repeated the name and four summaries that described looks; the builder swept all 17 entries for the same defects. Round 2 approved. No mutation score: no `src/` change.

- 2026-12-14 FR-025 (#77): `curation/components.json` gains the 19 data display entries of specs/08 §3 (Avatar, Badge, Chip, Divider, List*, Table*, Tooltip, Typography and the rest), each with a summary, keywords, a11yNotes and one example per specs/08 §6.
  `tests/data/curation/data-display.test.ts` covers FR-025-1 to FR-025-4: names and order, schema, and examples that typecheck and pass the example checks.
  Round 1 removed keywords that repeat the name, summaries that describe looks, and non-a11y notes, and gave the Avatar example `role="img"`; the builder swept all 19 entries for the same defects. Round 2 approved. No mutation score: no `src/` change.

- 2026-12-14 FR-023 (#75): `scripts/snapshot/tokens.ts` flattens the light and dark MUI themes into the six token groups of specs/08 §5 and gives each path the usage text of the first matching rule in `curation/token-usage.json` (23 rules, specific before broad; `*` matches one or more characters).
  Every path with no matching rule is collected into `problems`; `buildTokenModes` returns the `modes` groups, and `meta` and the CLI wiring come with FR-028.
  Round 2 narrowed the heading rule to `typography.h*.*`, so `typography.htmlFontSize` gets the global typography text, with a test for both. No mutation score: Stryker covers only `src/`.

- 2026-12-14 FR-020 (#74): `scripts/snapshot/cli.ts` is the snapshot generator command line per specs/08 §1 and §7: it reads and schema-checks `curation/components.json` and `curation/token-usage.json`, runs the builders, checks the output with Zod and the FR-014 integrity checks, then writes (`$schema` first, 2-space JSON) or compares in check mode, with exit codes 0, 1 and 2.
  Resumed from the branch pushed by an earlier run (e60405e, OQ-10 (a)); the stray `tsbuildinfo` is gone. Wiring to `npm run snapshot` comes with FR-028.
  Round 2 added an FR-020-3 test with schema-invalid (valid JSON) curation files. No mutation score: Stryker covers only `src/`.

- 2026-12-14 FR-044 (#72): `src/validate/rules/hardcoded-spacing.ts` reports px strings under the specs/06 §9.1 spacing keys in `sx`/`style` (and numbers in `style`), and px strings in spacing-key or `spacing` attributes of MUI elements, per specs/06 §9.2; `src/validate/spacing.ts` gives the §9.3 rounding (half up) and fix text.
  `forEachStyleValue` moved from hardcoded-color.ts to `src/validate/style.ts` unchanged; the rule joins `RULES` after hardcoded-color and the AC-VC-7 corpus.
  Round 2 added tests for `style` px and `auto`, `<Stack spacing={2}>`, MUI attribute cases, all 43 §9.1 keys, and limited responsive values to one level. Mutation 90.31%.

- 2026-12-14 FR-043 (#69, #71): `src/validate/rules/hardcoded-color.ts` reports literal colors in `sx`/`style` values and the `color`, `bgcolor`, `backgroundColor` and `borderColor` attributes of MUI elements per specs/06 §8.2, with the nearest palette token as the fix; `src/validate/color.ts` parses hex, rgb(a) and hsl(a).
  `src/data/indexes.ts` gains `paletteRgb` (opaque palette colors only, specs/04 §5.4); the rule joins `RULES` after invalid-variant.
  Merged by Justin after round 1 (REQUEST_CHANGES, 5 findings) with the fixes still open. #71 landed them (OQ-12 (a)): literals in conditional, logical and array style values, the mutant-killing tests and the `buildPatternTerms` revert; round 2 approved. Mutation 91.18%.

- 2026-12-14 FR-042 (#68): `src/validate/rules/unknown-prop.ts` reports a prop a curated component does not accept per specs/06 §6, on the attribute name, with a did-you-mean fix over its props; `allowedAttributes`, `key`, `ref`, `children`, `data-*`, `aria-*` and namespaced names pass, and an element with `component` is skipped.
  `src/validate/rules/invalid-variant.ts` reports a string-literal value outside the prop's listed values per specs/06 §7, with `Use '<best>'.` or the full list as the fix. Both join `RULES` and the AC-VC-7 corpus.
  Rounds 1 and 2 made the tests bite (an uncurated export, `key`/`ref`/`children`/`aria-*` allowed in their own right, spread, valueless and namespaced attributes). Escalated after round 2 with one test line open; Justin's session applied it and round 3 approved. Mutation 91.05%.

- 2026-12-14 FR-041 (#67): `src/validate/rules/unknown-component.ts` reports a non-curated MUI component per specs/06 §5 with a did-you-mean fix (curated names first, then exports), and is the first entry in `RULES`.
  `src/tools/validate-code.ts` registers `validate_code` fifth in TOOLS (specs/01 §8): `min_length` on the trimmed code, `max_bytes` on the code as sent, and the code is validated unchanged (PQ-7).
  Round 2 tested the suggestion order (`Paperr` from exports, `ButtonBas` curated first) and asserted the full AC-SRV-6 error bodies and the next valid call. Mutation 89.38%.

- 2026-12-14 FR-040 (#66): `src/validate/bindings.ts` collects import bindings per specs/06 §4 (MUI root named imports, `@mui/material/<Name>` default imports, namespaces, everything else non-MUI) and resolves element names by the six rules with curated and exported flags.
  `src/validate/index.ts` gives `validate(code, data, rules)`, the `Rule` type, `RuleContext` and an empty `RULES` list; parse errors return per AC-VC-3, and AC-VC-7 is a fast-check property.
  Round 2 added tests for a named import from a component subpath, a default import from the bare root and the path's `$` anchor, and renamed a misnamed test. Mutation 92.53%.

- 2026-12-14 FR-013 (#57): `src/validate/parse.ts` parses TSX into an AST or one `parse-error` issue and never throws; `walk.ts` visits each node once with its ancestors; `style.ts` traverses every specs/06 §8.1 style-value form and gives the literal-string helper.
  The commit (2fb8fbc) came from an earlier loop run that stopped without a PR; Justin kept it and waived the size limit for FR-013 only (OQ-9). Mutation 89.93%.
  Merged by Justin directly, with no reviewer run and no escalation comment, so Rounds is `n/a` and the builder is Haiku (commit trailer); this entry records it after the fact.

- 2026-12-13 FR-022 (#62): `scripts/snapshot/props.ts` `extractProps(checker, propsType, location)` returns a component's props (sorted, keys in specs/05 §1.2 order), DOM attribute sets and slots per specs/08 §4.2 to §4.5 and §4.7; `mergeDomAttributeSets` builds the sorted, unique top-level record.
  Round 1 made the tests bite (exact §7.1 values, the 500 and 300 cuts, InputBase deprecation, the outside-MUI fallback, TextField's slots) and cut every `type` at 300; round 2 asked for §1.2 key order.
  Escalated after round 2. Justin answered OQ-11 (slot descriptions cut at 300, #64); his session applied the key order and the slot cut with tests and merged it.

- 2026-12-13 FR-021 (#59): `scripts/snapshot/program.ts` `buildProgram(curation, root)` builds the TypeScript program over MUI 9.6.0 and returns exports, `muiVersion`, the component fields of specs/08 §4, the `__Props_<Name>` types, the checker and sorted problems.
  A curated name that MUI does not export, or one with no `<Name>Props` type, is reported as a problem in the exact specs/08 §2 wording.
  Approved in round 1; the reviewer ran it over all 68 curated names with 0 problems. Mutation has no score here, since Stryker covers only `src/`.

- 2026-12-13 FR-017 (#55): `src/index.ts` is the stdio entry point: config, `loadData`, data errors to stderr as `design-system-mcp: data error in <file>: <path>: <message>` with exit 1, then stdio connect and an `info` ready line.
  SIGINT, SIGTERM and stdin close call `server.close()` and exit 0; unhandled rejections and exceptions are logged at `error` without exiting.
  Approved in round 1. `tests/contract/stdio.test.ts` spawns the built server; mutation has no score here, since specs/11 excludes `src/index.ts`.

- 2026-12-13 FR-066 (#53): `scripts/check-retro-records.mjs` exports a pure `checkRecords({ progress, taskLog })` and a CLI that prints one `FR-NNN: message` line per gap of specs/11 §12.6 and exits 1 on any gap.
  The `retro:check` script runs it; fixtures in `tests/fixtures/retro/` cover a complete record set and each gap kind; `n/a` rounds and unfinished tasks need no rework notes or records.
  Round 2 removed a committed `example-app/tsconfig.tsbuildinfo`. Mutation has no score here, since Stryker covers only `src/`.

- 2026-12-13 FR-065 (#49): `scripts/routing-score.mjs` scores a requirement file by specs/11 §11.1 and `scripts/routing-report.mjs` checks the Routing Ledger by §11.4, with the `routing:score` and `routing:report` scripts.
  Round 2 grouped routed rows by score range and builder together and built the backfill baseline from Haiku rows only (17 / 1.82 and 4 / 2.50), and removed a committed `tsbuildinfo`.
  Approved in round 2; Justin merged it because the CI runs on the fix commits waited for approval (`action_required`, counted as 2 failed runs with no jobs).

- 2026-12-13 FR-012 (#46): `src/validate/issues.ts` gives rule severities, the Issue and ValidationResult Zod schemas (severity and count refinements) and `finalize(issues, muiVersion)` (dedupe, sort).
  Code fixtures `tests/fixtures/code/{known-good,known-bad,parse-error}.tsx` and their `.expected.json` per specs/06 §12; eslint ignores and tsconfig excludes `tests/fixtures/code` only (OQ-7).
  Round 2 tested the severity refinement on its own and wrote the `<C>` placeholders as bare names ("Button does not accept prop 'colour'.", "TextField has no accessible label.").

- 2026-12-13 FR-049 (#44): MSW 3.0.10 mock API in `example-app/src/mocks/` (login, accounts, portfolio, orders, 40 transactions) per specs/10 §3, started before render in `main.tsx`.
  `example-app/src/api.ts` holds the types, fetch helpers and the documented `sort`, `page` and `pageSize` formats; transaction dates come from a fixed formula.
  Approved in round 1. Mutation has no score here, since Stryker covers only root `src/`; reviewer note: `totalGainPct` 0.1831 vs 0.1826 computed (no spec value).

- 2026-12-13 FR-048 (#43): `example-app/src/App.tsx` shell (AppBar "Example Bank", link Tabs with the current route selected, one `Container component="main"`, no shell on login).
  `example-app/src/format.ts` gives `formatCurrency`, `formatPercent` (two decimals) and `formatDate` (en-US, UTC, "Nov 30, 2026"); the specs name no date or percent format.
  Round 2 made the FR-048-3 test load the formatter under America/New_York, so it fails without `timeZone: "UTC"`.

- 2026-12-13 FR-047 (#42): `example-app/` npm workspace (Vite, exact pins, tsconfig, Playwright config per specs/10 §5) with the theme, hash routing and five placeholder screens.
  Root `package.json` gains `workspaces` and the `typecheck`, `app:dev`, `app:build`, `test:visual` and `test:visual:docker` scripts of specs/11 §1.
  Approved in round 1. Reviewer note: `example-app/tsconfig.tsbuildinfo` is not in the specs/11 §2 `.gitignore` list; it must not be committed.

- 2026-12-13 FR-032 (#41): `src/tools/get-tokens.ts` (strict input, optional `group`, `mode` defaulting to `light`) returns tokens per specs/01 §6, registered third in TOOLS.
  Output reports `group: "all"` when no group is given and keeps snapshot and TokenGroup order.
  Round 2 added the AC-SRV-6 case that checks a valid call succeeds after an invalid one on the same client.

- 2026-12-13 FR-031 (#40): `src/tools/get-component.ts` (strict input, specs/01 §5 name matching) returns the full component record, registered second in TOOLS.
  NOT_FOUND uses did-you-mean suggestions, and a separate message for uncurated exports in the export's spelling, always with `field: "name"`.
  Round 2 added the bare `<Button>` form, a two-suggestion exact message and the AC-SRV-6 next-valid-call case.

- 2026-12-13 FR-030 (#35): `src/tools/list-components.ts` (specs/01 §4 text, strict input) and `src/search/component-filter.ts` (`filterComponents`, `splitCamel` per specs/07 §5), registered first in TOOLS.
  Results are filtered by category and query words over name parts and keywords, then sorted by name in code-point order.
  Round 2 added a reversed-input sort test with a code-point vs locale pair, full error-body assertions for AC-SRV-6 and a keyword-join case.

- 2026-12-13 FR-019 (#32): `.github/dependabot.yml` (npm and github-actions weekly, minor and patch grouped, `@mui/*` majors ignored), `nightly.yml` (06:00 UTC, eval:llm, mutate:all, audit) and `update-baselines.yml`.
  `update-baselines.yml` validates names against specs/10 §5, runs Playwright in `example-app`, stages only the declared PNGs, and uploads before and after images from `baseline-images/`.
  Rounds 1 and 2 fixed the Playwright config path, name filtering, a branch-name script injection, nightly steps after a failed eval, and the container artifact path; round 3 approved.

- 2026-12-13 FR-034 (#34): `src/tools/recommend-pattern.ts` (strict input, trimmed need 3 to 500, limit 1 to 5 default 3) returns ranked patterns per specs/01 §7 and specs/07 §4, registered in TOOLS.
  NO_MATCH lists every pattern id sorted, or says "No patterns are available."; `ToolDefinition.handler` uses method syntax so typed tools fit TOOLS.
  Round 2 added an out-of-order AC-RP-4 case, a default-limit need matching all three fixtures, AC-RP-3 rejections and AC-SRV-6 follow-up valid calls.

- 2026-12-13 FR-016 (#33): `src/registry.ts` (ToolDefinition, TOOL_ANNOTATIONS, empty TOOLS) and `src/server.ts` `createServer`, with tools/list computed once and input schemas from `z.toJSONSchema(..., { io: "input" })`.
  `tools/call` is registered through `Protocol.prototype.setRequestHandler` (ADR-25), so non-object arguments get INVALID_INPUT `(root)`; dispatch follows specs/04 §5.3 steps 1 to 5.
  Round 2 added tests for defaulted fields being optional, handlers receiving `ctx.data`, and the empty TOOLS default; `tests/helpers/memory-client.ts` connects in memory.

- 2026-12-13 FR-033 (#31): `src/search/pattern-score.ts` `scorePatterns` scores and ranks patterns per specs/07 §4.2 to §4.5, with matchReason text and a code-point id tie-break.
  `src/data/indexes.ts` builds the per-pattern T, K and X term sets and normalized triggers once; `load.ts` passes the parsed patterns in.
  Round 2 added hand-built tie-order tests (reverse, prefix and case-only ids) and the trigger-with-no-terms matchReason case.

- 2026-12-13 FR-018 (#27): `.github/workflows/ci.yml` with the seven jobs of specs/11 §3, SHA-pinned actions and `contents: read`; `.github/pull_request_template.md`; the `audit:prod` script.
  `tests/unit/ci/ci-workflow.test.ts` checks jobs, triggers, permissions and pins. The PR body links a failing and a passing run for lint, typecheck, schemas:check, vitest, node-24, mutation, audit:prod and gitleaks.
  Rounds 1 and 2 asked for the AC-CI-1 evidence and a real below-70 mutation failure; round 3 approved. snapshot:check, visual, baseline-guard and evals-llm are bootstrapped until FR-028, FR-047, FR-055 and FR-062/FR-063.

- 2026-12-13 FR-015 (#23): `src/errors.ts` with `ErrorCode`, `ToolError`, `successResult`, `errorResult` (per-code fields, suggestions capped at 10) and the INTERNAL error helpers.
  `invalidInputFromZod(error, args, schema)` maps the first Zod issue to every specs/01 §3.2 row plus `(root)`; a `max_bytes` issue uses params `{ rule, limit, bytes }`.
  Round 2 made NOT_FOUND and NO_MATCH always carry `suggestions` (`[]` when none). Reviewer note: tools must always pass `field` for NOT_FOUND.

- 2026-12-13 FR-014 (#21): `src/data/load.ts` loads and validates components, tokens and patterns with the integrity checks I-1 to I-8; `src/data/indexes.ts` builds the lookup indexes.
  Merged by Justin directly, without a loop review round; this entry records it after the fact.
  Tests cover AC-DATA-2 (each integrity check), FR-014-1 (missing and invalid files), FR-014-2 and FR-014-3.

- 2026-12-13 FR-011 (#20): `Pattern` Zod schema in `src/data/schemas.ts` (normalized unique triggers, reviewedBy/reviewedAt rule) and `schemas/pattern.schema.json`.
  Three draft pattern fixtures in `tests/fixtures/data/patterns/` with the specs/07 §4.6 scoring fields; their examples typecheck under AC-DATA-4.
  Round 2 added the `$schema` key to the Pattern schema so pattern files that start with `$schema` pass JSON Schema validation.

- 2026-12-13 FR-009 (#19): `tests/fixtures/data/components.json` part 2 adds MenuItem, Select, Stack, TextField, Tooltip and Typography (13 components in all).
  FR-009-1 asserts the specs/05 §7.1 lists exactly; Select and TextField keep `inheritsFrom: null` since their parents are not in exports (I-1).
  Round 2 gave the MenuItem and Select examples a real InputLabel, so `labelId` points to an element.

- 2026-12-13 FR-008 (#18): `tests/fixtures/data/components.json` part 1: meta, exports, DOM attribute sets and the first 7 components of specs/05 §7.1.
  Tests assert the §7.1 lists exactly, and AC-DATA-4 typechecks every component example.
  Round 2 matched the fixture to the MUI 9.6.0 typings: Checkbox inherits ButtonBase, the missing slots, quoted defaults and first Demos links.

- 2026-12-13 FR-003 (#17): `src/logger.ts` writes `design-system-mcp [<level>] <message>` lines at or above the set level, to a given stream or to stderr through `console.error`.
  `src/config.ts` `resolveConfig(env, cwd, moduleUrl)` resolves the data dir and log level, falling back to `warn` with a warning.
  Round 2 made the stream optional (stderr by default) and made the FR-003-2 test set conflicting `process.env` values.

- 2026-12-13 FR-002 (#16): `stryker.config.mjs`, `scripts/mutate-changed.mjs` and `scripts/check-baseline-guard.mjs`, with the `mutate:changed`, `mutate:all` and `guard:baselines` scripts.
  With `STRYKER=1`, Vitest runs only the unit and in-memory contract tests; mutate:changed skips cleanly when no src/ file changed.
  Round 2 matched the changed-file listing to specs/11 §5 (`--diff-filter=AM`, renames left out) and fixed the PR body format.

- 2026-12-13 FR-010 (#15): `tests/fixtures/data/tokens.json` holds the specs/05 §7.2 token paths for light and dark, with values read from MUI `createTheme()`.
  Tests check the exact path lists, every value against the installed MUI, and that only palette differs between modes.
  Usage strings are hand-written in the fixture, since curation/token-usage.json does not exist yet.

- 2026-12-13 FR-007 (#14): `tests/helpers/example-checks.ts` checks example modules against specs/09 §3 rules 1, 2, 3 and 7.
  `muiNamedImports` lists the named MUI imports; `checkExampleModule` returns `{rule, message}` violations.
  Round 2 added tests for allowed Math/Date calls, `new Map()`/`new Set()`, mixed default-and-named imports and deep icon paths.

- 2026-12-13 FR-004 (#13): `src/search/normalize.ts` gives normalize, stem, tokenize and the stopword list; `src/search/did-you-mean.ts` suggests names by OSA distance.
  Suggestions are ranked by distance with a stable code-point tie-break; keys ignore case and punctuation.
  Round 2 added tests for single-character words, the end-anchored stem exception and both halves of the transposition check.

- 2026-12-13 FR-006 (#11): `tests/helpers/tsc-sandbox.ts` typechecks files in a unique, removed run folder under `.cache/tsc-sandbox/`.
  `evals/llm/sandbox/tsconfig.json` holds the sandbox compiler options; diagnostics are reported with file, line and column.
  Round 2 made the helper throw rather than report clean when tsc fails, or emits positionless or non-input diagnostics.

- 2026-12-13 FR-005 (#10): Zod schemas for components, tokens, patterns and the snapshot in `src/data/schemas.ts`.
  `scripts/generate-schemas.ts` writes `schemas/*.schema.json`; the `schemas`, `schemas:check` and `check` scripts are added.
  Round 2 fixed the AC-DATA-1 test, which import side effects made always pass, and added the key-order and unique-path rules.

- 2026-12-13 FR-001 (#9): Package scaffold with exact dependency pins, scripts, tsconfigs, .nvmrc and MIT LICENSE.
  ESLint config enforces the folder import boundaries and no-console; Vitest has the four projects.
  `src/version.ts` exports the server name and version; mutation testing waits for FR-002.
