# 12 Decisions, plan corrections and open questions

## 1. Architecture decisions

Each entry: the decision, then why. Changing one is a `spec-change`.

| ID | Decision | Why |
|---|---|---|
| ADR-01 | Pin `@mui/material` and `@mui/icons-material` 9.6.0 | Latest release at spec time; the plan named no version. Pinning keeps the snapshot, tests and example app on one version. |
| ADR-02 | TypeScript 6.0.3, not 7 | TypeScript 7 (the native compiler) ships only an unstable JavaScript API, and `typescript-eslint` 8.75 requires TypeScript below 6.1. The generator needs the stable compiler API. |
| ADR-03 | Babel parser for `validate_code`; TypeScript stays a dev dependency | Babel is small, gives 1-based lines, throws located syntax errors, and keeps the runtime light. No type-checking is needed at run time because props come from the snapshot. |
| ADR-04 | Low-level SDK `Server` with our own dispatcher instead of `McpServer.registerTool` | One place controls input validation and the exact error shape, independent of how the SDK version in use reports validation failures. |
| ADR-05 | Tool errors are results with `isError: true` and a JSON text body, no `structuredContent`; only an unknown tool name is a JSON-RPC error | The model sees and can act on the error. Leaving out `structuredContent` avoids clients rejecting error bodies that do not match `outputSchema`. |
| ADR-06 | Outputs that were arrays in the plan are wrapped in objects (`{ total, components }`, `{ need, patterns }`) | MCP `structuredContent` must be a JSON object. |
| ADR-07 | Category value `data-display` instead of "data display" | Enum values without spaces are easier for models and JSON Schema. |
| ADR-08 | Severities: `hardcoded-*` are warnings, everything else is an error; `valid` means no errors | A literal color should lower the eval's token score, not hard-fail the whole screen. Unknown props, bad values and missing labels are real defects. |
| ADR-09 | Unimported capitalized names that match curated components are checked as MUI | Engineers and models often validate fragments without import lines (D-07). |
| ADR-10 | The snapshot stores every `@mui/material` export name | So `unknown-component` flags only names MUI really lacks, not real but uncurated exports such as `CssBaseline`. |
| ADR-11 | Deterministic keyword and phrase scoring for `recommend_pattern` | The server makes no model or network calls; scoring is testable to the exact number. |
| ADR-12 | LLM evals: Sonnet 5.5 builds at effort `medium`, Opus 5.5 judges at effort `high`, three judge runs with the median; no server-side refusal fallbacks | Sonnet mirrors the everyday engineering model; Opus is the plan's judge. A refusal fallback would swap the measured model, so a refusal is retried once and otherwise reported as inconclusive. |
| ADR-13 | A fifth rubric criterion, `requirements` (does the screen contain what the prompt asked for) | The plan's four criteria could all score 5 on a screen that skips the review step the prompt required. |
| ADR-14 | `examples` are `{ title, code }` objects; `a11yNotes` and `layoutNotes` are string arrays | Titles help a model pick the right example; lists are easier to check and render than paragraphs. |
| ADR-15 | Visual baselines only from the pinned Playwright Docker image, written only by a label-triggered workflow that pushes with its own `GITHUB_TOKEN`; the orchestrator then starts CI with an empty commit | Screenshots differ across operating systems, and one workflow writing them keeps baseline changes reviewable. A `GITHUB_TOKEN` push does not start CI, but the empty commit does, so no personal token has to be stored or renewed. |
| ADR-16 | The blocking `npm audit` gate covers production dependencies only; the full audit is a warning and runs nightly | A transient advisory in a dev-only tool should not stop every PR. |
| ADR-17 | Node 26 in CI, `engines >=24`, a Node 24 test job | Vitest 5 needs Node 22.12, 24 or 26+; Node 26 is the active LTS in December 2026. |
| ADR-18 | CODEOWNERS on `specs/`, `.claude/`, `CLAUDE.md`, `.github/` requests Justin's review but does not block merges into `integration`. Agents stay out of these paths through their prompts and the reviewer's scope check; tasks that must change them are Review `human` (merged as provisional); every release into `main` needs Justin's approval | The loop should run unattended. Requiring Justin on these paths would stop every CI and workflow task, and a personal repo cannot require one person's approval for some paths only. `main` is the human gate. |
| ADR-19 | `PROGRESS.md` changes only through PRs; in-flight status is read from PRs and labels (`11` §10) | `integration` is protected, so the orchestrator cannot push status commits to it directly. |
| ADR-20 | LLM evals run on PRs that touch relevant paths, plus nightly, not on every PR | Each run costs money and minutes; PRs that touch only docs, the example app or CI cannot change the score. |
| ADR-21 | `integration` is the default branch; `main` is the release branch | GitHub runs scheduled workflows (`claude.yml`, `nightly.yml`) only from the default branch, and PRs and Dependabot then target `integration` without extra settings. |
| ADR-22 | The agent loop runs on a schedule in GitHub Actions (`claude.yml`, hourly, up to 6 tasks a run; ADR-26), with a job timeout and a spending cap | The project builds without anyone starting runs; the timeout ends a stuck run, and the subscription's usage limits or the Console spending limit bound the cost. |
| ADR-23 | The builder sub-agent runs on Claude Haiku 5.5 (`model: haiku`) at effort `low`, except tasks routed to Sonnet by ADR-27; the orchestrator, reviewer and planner stay on Opus 5.5 | Cost: Haiku 5.5 lists at $0.10 / $0.50 per million input / output tokens, Sonnet 5.5 at $2 / $10. The Opus reviewer, the mutation gate and the escalation after two failed reviews still guard quality. If review rounds or `needs-human` labels rise, move the builder back to Sonnet. |
| ADR-24 | The agent loop may sign in with its own GitHub App, which can write `.github/workflows/` (`11` §4, §8) | The Claude GitHub App cannot push workflow files, so FR-018 (CI) and FR-019 needed a local run, and FR-018 gates the first task of tracks B to H. The cost is that an agent can change workflows that run on `integration` before Justin reviews them. Limits: the token covers this repository only; a task may change only the workflow files its Scope lists and never `claude.yml` (reviewer and orchestrator check); such tasks are Review `human` (ADR-18). |
| ADR-25 | `tools/call` is registered through the base `Protocol.prototype.setRequestHandler` with the server's own request schema, bypassing `Server.setRequestHandler` (`04` §5.3); `@modelcontextprotocol/sdk` stays exact-pinned at 1.32.2, and any SDK upgrade must re-run AC-SRV-5, AC-SRV-7 and FR-016-3 and pass them before it merges | SDK 1.32.2's `Server.setRequestHandler` validates every `tools/call` request against `CallToolRequestSchema` and answers non-object `arguments` with JSON-RPC -32602 before our handler runs, but `01` §3.2 requires `INVALID_INPUT` with `field: "(root)"` (ADR-04). The bypass relies on SDK internals, so the pin and those tests guard it (Justin, OQ-8, 2026-12-13). |
| ADR-26 | The agent loop's schedule is hourly at minute 17 (`17 * * * *`) with up to 6 tasks a run, instead of every 4 hours with up to 3 (`11` §4) | About 46 tasks remained; 4-hour runs of 3 tasks would take about 2.5 days. The `agent-loop` concurrency group (`cancel-in-progress: false`) makes an overlapping start wait, and GitHub keeps one pending run, so runs follow each other without overlap; an idle run only returns the summary. Justin disables the workflow once every task is merged or provisional (Justin, 2026-12-13). Minute 17, not 0: GitHub names the start of every hour as high load, when scheduled runs can be delayed or dropped; none of the nine minute-0 slots from 2026-12-13 04:00 to 21:00 UTC started a run (Justin, 2026-12-13). |
| ADR-27 | The orchestrator routes each task to a builder model by a score from 1 to 10 computed from its requirement file (`11` §11): 1 to 4 to Haiku 5.5, 5 to 10 to Sonnet 5.5. Opus 5.5 still writes the plan and reviews. The routing is checked every 10 routed tasks against thresholds set in advance (`11` §11.4) | The back-test on the 25 merged task PRs (`specs/baselines/builder-routing-backtest.md`) found that only tasks scoring 5 or more needed more review rounds on Haiku (2.50 against 1.82), driven by the two `.github/` workflow tasks. Every Opus review round costs more than the builder's saving, so the harder tasks go to the model that should need fewer rounds. The back-test could not show that Sonnet does: only 3 tasks were built by Sonnet. The checkpoints decide that from new data. |
| ADR-28 | Retro records are kept in `docs/retro/` and `PROGRESS.md`, written by the orchestrator in each task's PR, plus a metrics-only step in `claude.yml` (`11` §12). Loop transcripts are not kept | The retro needs per-task models, rounds, rework and cost, and the questions and corrections Justin made. Cost exists only inside the loop run, and the run page of a public repository is public, so the workflow copies metrics and never tool output. Local session transcripts are Justin's to export. |
| ADR-29 | Both jobs of `claude.yml` check out with `persist-credentials: false`, so the Claude action's app token is git's only credential (`11` §4) | With the default, `actions/checkout` v7.0.1 leaves `GITHUB_TOKEN` in a file git loads through `includeIf.gitdir:`, and `anthropics/claude-code-action` v1.0.298 removes only credentials reachable through `include.path`. Every `git push` in the loop then went out as `github-actions[bot]`: on FR-012 (#46) and FR-065 (#49) the CI runs for those pushes never ran a job, and only events made with the app token (opening the PR, and two later FR-012 commits) started CI. The spec already required App-token pushes; this makes the workflow meet it (Justin, 2026-12-13). |
| ADR-30 | The task size of about 300 changed lines counts source only: tests, test fixtures, lockfiles and generated files (`data/`, `schemas/`, screenshot baselines) do not count (CLAUDE.md rule 5). The planner's Size field still estimates all changed lines, tests included, because the routing score reads it (`11` §11.1) | Of the 28 task PRs merged by 2026-12-13, 15 changed more than 300 hand-written lines (median 315), but only 2 had more than 300 lines of source; tests were most of the excess, and the 70% mutation gate asks for strong tests. The builder stopped twice in one run on test-heavy diffs (OQ-9, OQ-10), and each stop waited for Justin. The limit exists to keep the logic a reviewer must check small, and that is the source. |
| ADR-31 | A builder that finds `origin/task/FR-NNN-*` already pushed with no PR continues from it: it merges `integration` in (no rebase, no force-push), removes committed build output, and finishes the task, instead of starting a new branch | A run can push a task branch and stop before its PR (FR-013's 2fb8fbc). The next builder cannot push a fresh branch of the same name, so it stopped and asked (OQ-9). Continuing keeps work that may already pass, and the gates and review check it as usual. |

## 2. Corrections to `docs/plan.md`

| # | Plan says | Specs say | Where |
|---|---|---|---|
| 1 | CLAUDE.md goal: "a remote MCP server ... to engineers, designers and PMs" | Local stdio server for engineers; remote and designers/PMs are non-goals | `00` §3, §6. Fix the Goal line in CLAUDE.md. |
| 2 | Install Node 20 or newer | Node 26 (24 minimum) | `11` §2, ADR-17 |
| 3 | Repo layout in section 1 | Adds `data/`, `curation/`, `schemas/`, `scripts/`, `evals/llm/`, `example-app/`, `docs/`, `specs/baselines/` | `04` §1 |
| 4 | Tool outputs that are arrays | Wrapped in objects | ADR-06 |
| 5 | "DataGrid-free Table" | DataGrid is MUI X, out of scope; Table is the core component | `00` §6 |
| 6 | LLM-judged evals on every PR | Relevant paths plus nightly | ADR-20 |
| 7 | Rubric with four criteria | Five criteria | ADR-13 |
| 8 | Orchestrator sets statuses in `PROGRESS.md` directly | Through PRs; in-flight status from GitHub | ADR-19. Update `run-next-task.md` step 1 to resolve status from open PRs and labels. |
| 9 | Agent loop concurrency not stated | One orchestrator at a time (`agent-loop` concurrency group) | `11` §4 |
| 10 | Setup labels: `needs-human`, `spec-change` | Also `provisional`, `update-baselines` | `11` §7 |
| 11 | Setup secrets: Claude app auth | Also `ANTHROPIC_API_KEY` for evals; no personal GitHub token (ADR-15) | `11` §8 |
| 12 | Track G depends on "C, D tool, E" | The deterministic suite also needs the generated snapshot (B6) and the five patterns (provisional) | `03` §1 |
| 13 | Track A "CI gates" task reviewed by agent | It changes `.github/`, which is code-owned, so its review is `human`: it merges as provisional and Justin reviews it afterwards | ADR-18 |
| 14 | `examples: [code]` | `examples: [{ title, code }]` | ADR-14 |
| 15 | Branch protection setup | Also CODEOWNERS; a setup test showed code-owner review did not block merges with 0 required approvals, so it is off and ADR-18 applies | `11` §6 |
| 16 | Allow GitHub Actions to create and approve pull requests | Off; workflow token read-only by default | `11` §6 setup notes |
| 17 | Branch protection with required checks from the start | Required checks added once `ci.yml` exists | `11` §6 setup notes |
| 18 | The agent loop runs only when started by hand or by an `@claude` mention | Also hourly on a schedule, with `integration` as the default branch | ADR-21, ADR-22, ADR-26 |
| 19 | builder: Sonnet, low effort | Haiku 5.5, low effort | ADR-23 |
| 20 | builder: one model for every task | Haiku 5.5 by default, Sonnet 5.5 for tasks scoring 5 to 10 | ADR-27 |
| 21 | Size: one PR of roughly 300 changed lines or fewer | About 300 changed lines of source; tests, fixtures, lockfiles and generated files do not count | ADR-30 |

## 3. Open questions for Justin

Defaults below apply until answered. Answering one is a `spec-change` PR (or a reply the planner turns into one).

| ID | Question | Default |
|---|---|---|
| OQ-1 | The plan names the repo `design-system-mcp`; this folder is `ui-component-mcp`. Which name for the GitHub repo and the server? | `design-system-mcp` |
| OQ-2 | LLM evals cost real money on each qualifying PR (a few dollars per run is the rough expectation; the harness prints the actual figure). Keep them on PRs after seeing the first run's cost, or move them to nightly only? | PRs touching relevant paths, plus nightly |
| OQ-3 | License for the repo? | MIT |
| OQ-4 | Publish to npm later so users can run `npx design-system-mcp`? | Not in v1 |
| OQ-5 | Should the eval builder model be Opus 5.5 instead of Sonnet 5.5 (higher scores, higher cost, less like everyday use)? | Sonnet 5.5 |
