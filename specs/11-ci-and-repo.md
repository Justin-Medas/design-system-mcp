# 11 CI and repo

## 1. npm scripts (root `package.json`)

| Script | Command |
|---|---|
| `build` | `tsc -p tsconfig.build.json` |
| `typecheck` | `tsc -p tsconfig.json --noEmit && npm run typecheck -w example-app --if-present` |
| `lint` | `eslint .` |
| `test` | `npm run build && vitest run` |
| `test:unit` | `vitest run --project unit` |
| `test:contract` | `npm run build && vitest run --project contract` |
| `test:data` | `vitest run --project data` |
| `test:evals` | `vitest run --project evals` |
| `mutate:changed` | `node scripts/mutate-changed.mjs` |
| `mutate:all` | `stryker run` |
| `schemas` / `schemas:check` | `tsx scripts/generate-schemas.ts` / same with `--check` |
| `snapshot` / `snapshot:check` | `tsx scripts/generate-snapshot.ts` / same with `--check` |
| `eval:llm` | `npm run build && tsx evals/llm/run.ts` |
| `app:dev` / `app:build` | `npm run dev -w example-app` / `npm run build -w example-app` |
| `test:visual` | `npm run test:visual -w example-app` |
| `test:visual:docker` | Runs `npm ci && npm run test:visual` inside `mcr.microsoft.com/playwright:v1.66.1-noble` with the repo mounted and `node_modules` in an anonymous volume, so the host's `node_modules` are untouched |
| `audit:prod` | `npm audit --omit=dev --audit-level=high` |
| `guard:baselines` | `node scripts/check-baseline-guard.mjs` |
| `routing:score` | `node scripts/routing-score.mjs` |
| `routing:report` | `node scripts/routing-report.mjs` |
| `retro:check` | `node scripts/check-retro-records.mjs` |
| `check` | `npm run lint && npm run typecheck && npm run schemas:check && npm test` |

Until `example-app/` exists, `typecheck` is `tsc -p tsconfig.json --noEmit` and `package.json` has no `workspaces` field, because npm 11 exits 1 with "No workspaces found" even with `--if-present`. The task that creates `example-app/` adds both.

These are the commands for the CLAUDE.md "Commands" section: Install `npm ci`; Test (all) `npm test`; Lint `npm run lint && npm run typecheck`; Mutation `npm run mutate:changed`; Evals `npm run test:evals` (deterministic) and `npm run eval:llm` (LLM-judged, needs `ANTHROPIC_API_KEY`).

Vitest config sets `passWithNoTests: true` so empty projects do not fail early in the build.

## 2. Repo files

- `.nvmrc`: `26`.
- `.gitignore`: `node_modules`, `dist`, `.cache`, `reports`, `coverage`, `test-results`, `playwright-report`, `evals/llm/results`, `example-app/dist`, `.env*`, `.DS_Store`.
- `eslint.config.js`: flat config; `typescript-eslint` `recommendedTypeChecked` for `src`, `tests`, `scripts`, `evals`, `example-app/src`; `eqeqeq`; `@typescript-eslint/no-floating-promises`; the import and console rules of `04` §2. Ignores build output, reports, `example-app/public/mockServiceWorker.js` and `tests/fixtures/code/**`.
- Code fixtures outside lint and typecheck: `eslint.config.js` ignores `tests/fixtures/code/**` and `tsconfig.json` excludes it (`"exclude": ["tests/fixtures/code"]`). These files are deliberately bad input for the validator (`06` §12, `05` §7.4): `known-bad.tsx` imports a name it never uses and `parse-error.tsx` does not parse, and their exact text is part of the contract. This is the only approved exclusion from the lint and typecheck gates (Justin, OQ-7, 2026-12-13); it is not a gate weakening, and no other path may be added to either list without a `spec-change`. FR-012 makes the change to both files as FR-001 left them on `integration`. The fixtures stay covered by their own tests (FR-012, FR-046).
- `.github/CODEOWNERS`: `/specs/`, `/.claude/`, `/CLAUDE.md`, `/.github/` owned by Justin. `PROGRESS.md`, `REPORT.md` and `data/` are not code-owned.
- `.github/dependabot.yml`: `npm` at `/` weekly with minor and patch updates grouped; majors of `@mui/*` ignored (a MUI major is a planned PR, `08` §8); majors of `typescript` ignored (ADR-02); `github-actions` weekly.

## 3. `ci.yml`

Triggers: `pull_request` to `integration` or `main`; `push` to `integration` or `main`. Top-level `permissions: contents: read`. Concurrency group `ci-${{ github.ref }}` with cancel-in-progress. Every third-party action is pinned to a commit SHA (Dependabot keeps them current). Node from `.nvmrc` with npm caching.

**Bootstrapping rule**: a job whose input does not exist yet (no `data/components.json`, no `example-app/package.json`, no `specs/baselines/llm-eval-baseline.json`) prints a `::notice::` saying why and exits 0. Once the input exists, the job is enforced. This lets Track A merge CI before the tracks that feed it.

| Job | Runs on | Steps | Fails when |
|---|---|---|---|
| `quality` | PR and push | `npm ci`, `lint`, `typecheck`, `schemas:check`, `snapshot:check` (bootstrapping rule), `build`, `vitest run` (all projects) | any step fails |
| `node-24` | PR and push | Node 24: `npm ci`, `build`, `vitest run --project unit --project contract` | any step fails |
| `mutation` | PR | `checkout` with full history, `npm ci`, `mutate:changed -- --base origin/${{ github.base_ref }}`; uploads `reports/mutation` | score below 70% on changed `src` files (§5) |
| `visual` | PR and push | In container `mcr.microsoft.com/playwright:v1.66.1-noble`: `npm ci`, `test:visual` (bootstrapping rule); uploads `test-results` on failure | screenshot diff, axe `serious`/`critical` violation, console error |
| `baseline-guard` | PR | full history; `guard:baselines -- --base origin/${{ github.base_ref }}` with the PR body in env `PR_BODY` | `10` §6 rules |
| `security` | PR and push | `audit:prod`; `npm audit --audit-level=high` as a warning only; `gitleaks/gitleaks-action` on full history | high or critical in production dependencies; any secret found |
| `evals-llm` | PR | If `specs/baselines/llm-eval-baseline.json` does not exist (bootstrapping rule: no paid run before the baseline), or no changed file matches `src/`, `data/`, `evals/llm/`, `specs/baselines/` or `package-lock.json`: notice and exit 0. Else `eval:llm -- --compare specs/baselines/llm-eval-baseline.json` with `ANTHROPIC_API_KEY`; writes the result table to `$GITHUB_STEP_SUMMARY`; uploads `evals/llm/results` | `03` §5 thresholds, or any hard fail |

Every job always runs (path filtering happens inside the job, never with `on.paths`), so required checks never stay pending.

CodeQL runs through GitHub's default setup, not in `ci.yml`.

## 4. Other workflows

- **`nightly.yml`**: `schedule` daily at 06:17 UTC and `workflow_dispatch`, on `integration`. Runs `eval:llm -- --compare` (full run regardless of paths, once the baseline file exists), `npm run mutate:all -- stryker.report.config.mjs` with `STRYKER=1` in the step's `env` (report only: a low score does not fail the run, §5), and the full `npm audit`. Uploads all reports.
- **`update-baselines.yml`**: `10` §6.
- **`claude.yml`**: the Claude Code GitHub Action (`anthropics/claude-code-action`, pinned SHA) that runs the agent loop unattended (ADR-22). It is written during setup, not by a task, because the loop cannot build the workflow it runs in.
  - Triggers: `schedule` hourly at minute 17 (`17 * * * *`), running `/run-next-task` for up to 6 tasks; `workflow_dispatch` with input `tasks` (integer, default 6); and `@claude` mentions in issue and PR comments, only when the comment's author is `Justin-Medas` (a job-level `if:`). Mentions from anyone else are ignored.
  - Scheduled runs use the workflow file on the default branch, `integration` (§6).
  - No cron in this repository runs at minute 0. GitHub names the start of every hour as a time of high load, when scheduled runs can be delayed and queued ones dropped, and advises another minute. With `0 * * * *` no scheduled run ever started (ADR-26).
  - The loop job has concurrency group `agent-loop` with `cancel-in-progress: false`, so only one orchestrator runs at a time and at most one run waits. Mention runs have their own group per issue or PR.
  - Hourly runs of up to 6 tasks keep the loop busy back to back without overlap (ADR-26): a run that starts while another is running waits in the `agent-loop` group, and GitHub keeps only one pending run, so later cron starts replace it instead of piling up. A run that finds nothing ready only returns the summary (`run-next-task` step 7), so an idle hour is cheap. Once every task is `merged` or `provisional`, Justin can stop the schedule with `gh workflow disable claude.yml`.
  - `timeout-minutes: 330` on the job (under GitHub's 6-hour limit), so a stuck run ends on its own.
  - Permissions: `contents: write`, `pull-requests: write`, `issues: write`, `actions: read`, and `id-token: write` (the Claude GitHub App's sign-in uses GitHub's OIDC token).
  - Claude sign-in from the secret in §8. The orchestrator runs with `--model claude-opus-5-5`; each sub-agent uses the model in its own prompt file.
  - Claude runs in the action's default auto mode, where a safety review decides tool calls no rule covers, with narrow allow rules for the loop's routine `git`, `gh pr` and `gh issue` commands (issues: list, view, create, edit, comment and close only). Actions are pinned to commit SHAs (§3).
  - The Claude GitHub App cannot create or change files under `.github/workflows/`. When the loop's own GitHub App is set up (§8: variable `LOOP_APP_CLIENT_ID`, secret `LOOP_APP_PRIVATE_KEY`), a step mints a token from it with `actions/create-github-app-token` (pinned SHA), limited to this repository and to contents, pull requests, issues and workflows write plus actions, checks and statuses read. The action uses that token, a step sets `LOOP_CAN_PUSH_WORKFLOWS=true`, and the orchestrator runs tasks whose scope includes workflow files. A task may change only the workflow files its Scope lists, and never `claude.yml`; the reviewer and the orchestrator check this before merging (ADR-24). Without the variable the step is skipped, the action signs in through the Claude GitHub App, and the orchestrator skips those tasks; Justin runs them with `/run-next-task` locally, where his token can push workflow files.
  - It MUST push and open PRs with a GitHub App token (the loop's own app, or the Claude GitHub App when that is not set up), not `GITHUB_TOKEN`, because events created with `GITHUB_TOKEN` do not start other workflows and CI would never run on agent PRs. So both jobs check out with `persist-credentials: false` (ADR-29): `actions/checkout` v6 and later keep `GITHUB_TOKEN` in a file that git loads through `includeIf.gitdir:` entries, the action removes only credentials it finds through `include.path`, and git would push with the leftover token.
  - A last step copies the orchestrator's final summary, and nothing else, to the run's step summary, so each run's outcome shows on its page. Run pages are public, so tool output is never copied.
  - To stop the loop: `gh workflow disable claude.yml`; to restart it: `gh workflow enable claude.yml`.

## 5. Mutation testing

`stryker.config.mjs`:

```js
export default {
  testRunner: 'vitest',
  plugins: ['@stryker-mutator/vitest-runner'],
  vitest: { configFile: 'vitest.config.ts' },
  mutate: ['src/**/*.ts', '!src/index.ts'],
  coverageAnalysis: 'perTest',
  thresholds: { high: 85, low: 70, break: 70 },
  reporters: ['clear-text', 'progress', 'html', 'json'],
  htmlReporter: { fileName: 'reports/mutation/index.html' },
  jsonReporter: { fileName: 'reports/mutation/mutation.json' },
  timeoutMS: 10000,
  disableTypeChecks: false,
};
```

`disableTypeChecks: false` stops Stryker from adding a `// @ts-nocheck` line to the top of the files it copies. That line moves every position in `tests/fixtures/code/known-bad.tsx` down by one, and AC-VC-1 checks those positions exactly, so the run would stop before testing any mutant. Vitest does not typecheck, so nothing needs the line, and the setting changes no threshold and leaves no file or mutant out.

When the environment variable `STRYKER=1` is set (`mutate-changed.mjs` and the nightly step set it), `vitest.config.ts` includes only the `unit` project and `tests/contract/**/*.memory.test.ts`. Without it, Stryker's initial test run also starts `tests/contract/stdio.test.ts`, which needs a built `dist/`, and stops.

`stryker.report.config.mjs`, used only by `nightly.yml` (§4):

```js
import base from './stryker.config.mjs';

export default {
  ...base,
  thresholds: { ...base.thresholds, break: null },
  disableTypeChecks: false,
};
```

- It is a second config file because Stryker's command line has no threshold option. The file is passed as `stryker run`'s `configFile` argument.
- `break: null` turns the threshold off, so any score exits 0. A run that cannot finish, for example because a test fails before any mutant is tested, still exits 1, so a missing report shows as a failed nightly run.
- `disableTypeChecks: false` repeats the gate's setting (above), so the nightly run does not depend on it.
- No pull request check uses this file. The 70% gate runs `mutate:changed`, which reads `stryker.config.mjs`.

`scripts/mutate-changed.mjs`:

1. `--base <ref>`, default `origin/integration`.
2. Changed files: `git diff --name-only --diff-filter=AM <base>...HEAD`, keep paths matching `^src/.*\.ts$`, drop `src/index.ts`. This selection is an exported function with unit tests (AC-CI-2).
3. None: print `No changed source files; mutation testing skipped.` and exit 0.
4. Otherwise run `stryker run --mutate <files joined by ",">` and exit with its code. The 70% break threshold then applies to the changed files only.

## 6. Branches, merges and protection

| Branch | Who merges | Rules (repository rulesets) |
|---|---|---|
| `main` | Justin | PR required; 1 approval; all checks in §3 plus CodeQL required; no force push; merge commits only (squashing `integration` into `main` would make the two branches diverge after the first release) |
| `integration` (default branch) | Orchestrator agent (`gh pr merge --squash --delete-branch`) | PR required; 0 approvals; all checks in §3 plus CodeQL required; branch must be up to date before merging; no force push |
| `task/FR-XXX-short-name` | Builder agent pushes | none |

`integration` is the default branch (ADR-21): GitHub runs scheduled workflows only from the default branch, and PRs and Dependabot target it without extra settings. The `main` ruleset names `refs/heads/main` directly.

Code-owned paths do not block merges into `integration` (ADR-18). CODEOWNERS makes GitHub request Justin's review on PRs that touch them, nothing more. A setup test on 2026-12-12 found that "Require review from Code Owners" did not block a PR when 0 approvals are required, so that setting is off rather than half-working.

Setup notes:

- Required status checks are added to both rulesets once `ci.yml` has merged (task A4) and each job has reported at least once. Requiring them earlier would block every PR, because no workflow exists to report them.
- Repository admins may bypass the rulesets in pull requests only (never by direct push), so Justin can merge his own `spec-change` PRs. Agents running locally act with Justin's token, so no prompt ever uses `gh pr merge --admin`.
- "Allow GitHub Actions to create and approve pull requests" stays off and the default workflow token is read-only. No workflow needs `GITHUB_TOKEN` to open PRs (the agent loop uses the Claude app's token; the baseline workflow only pushes a commit and comments), and an approval from Actions could satisfy `main`'s approval rule without Justin.
- Repository merge settings: squash and merge commits allowed (rulesets restrict each branch), rebase merging off, head branches deleted after merge, "update branch" button on.

The release PR from `integration` to `main` is opened by the orchestrator after writing `REPORT.md`, so Justin can approve and merge it.

## 7. Labels

| Label | Meaning | Applied by |
|---|---|---|
| `needs-human` | Agents stopped and need Justin | orchestrator |
| `spec-change` | PR changes `specs/`; only Justin merges | planner, orchestrator |
| `provisional` | Merged pending Justin's content review | orchestrator |
| `update-baselines` | Run the baseline workflow on this PR | orchestrator |
| `open-question` | The one issue that lists the questions waiting for Justin (§10) | orchestrator |

## 8. Secrets

| Secret | Used by | Notes |
|---|---|---|
| Claude sign-in for the agent loop: `CLAUDE_CODE_OAUTH_TOKEN` or `ANTHROPIC_API_KEY` | `claude.yml` | `CLAUDE_CODE_OAUTH_TOKEN` comes from `claude setup-token` and uses Justin's Claude subscription, whose usage limits cap the loop's cost. With an API key instead, the spending limit below caps it. |
| `ANTHROPIC_API_KEY` | `evals-llm` job, `nightly.yml` | API key from a Claude Console account; billed per run (`03` §3.7). The Console workspace holding it has a monthly spending limit. If `claude.yml` also uses an API key, it is this same secret. |
| `LOOP_APP_PRIVATE_KEY` (with the repository variable `LOOP_APP_CLIENT_ID`, which is not secret) | `claude.yml` loop job | Optional. The loop's own GitHub App (§4, ADR-24): private, owned by Justin, installed on this repository only, with Contents, Issues, Pull requests and Workflows read and write, and Actions, Checks and Commit statuses read. Without it the loop skips tasks that change `.github/workflows/`. |

There are no other secrets. The baseline workflow pushes with its own `GITHUB_TOKEN` (`10` §6).

## 9. Pull request template

```markdown
## Requirement
FR-XXX: <title> (specs/requirements/FR-XXX-<name>.md)

## Acceptance criteria and tests
| AC | Test file | Test name |
|----|-----------|-----------|

## Break checks
| AC | Statement | Break made | Test failed? |
|----|-----------|------------|--------------|

## Checked locally
- [ ] npm run lint && npm run typecheck
- [ ] npm test
- [ ] npm run mutate:changed

Visual-Changes: none

## Uncertain
None.
```

The Break checks table has one row for each statement of each criterion (`02` §4). Every row says `yes`: a break the test does not catch is fixed before the PR opens.

## 10. `PROGRESS.md` updates

`integration` is protected, so `PROGRESS.md` changes only through PRs:

- A task PR includes its own `PROGRESS.md` change (status `merged` or `provisional`, round count, Log entry). The orchestrator commits it to the PR branch just before merging.
- Status that has no PR yet or that a PR cannot record (`in-progress`, `in-review`, `blocked`) is read from GitHub, not from the file: an open PR on `task/FR-XXX-*` without `needs-human` means `in-review`; with `needs-human` means `blocked`. The orchestrator command resolves status this way.
- The Human Review Queue, Blocked and Open Questions sections are updated in the same task PRs, or in a small `chore/progress-<date>` PR when nothing else is merging.
- Justin hears about Open Questions through one GitHub issue, labeled `open-question` and assigned to him (ADR-35). The orchestrator opens it, updates it when the set of open questions changes, comments when a question is new, and closes it when none is left (`run-next-task` step 8). `PROGRESS.md` stays the record: nothing written on the issue is an answer or an approval.
- A builder question that is only about how the work is delivered is decided by the planner and lands through a `plan/FR-NNN-<name>` PR, which the reviewer checks and the orchestrator merges (ADR-34). It may change `specs/requirements/`, `PROGRESS.md` and `docs/retro/corrections.md`, and nothing else.
- Justin approves or rejects a provisional task by commenting `/approve` or `/reject <reason>` on its merged PR. Only comments from his GitHub login (named in CLAUDE.md) count; the orchestrator turns them into a `chore/approve-FR-NNN` PR or a planner fix task.

## 11. Builder routing

Which model builds a task depends on its score from 1 to 10 (ADR-27). The orchestrator computes the score from the requirement file before it starts the builder.

### 11.1 Score

The score runs from 1 to 10. Start at 1 and add the points of every signal that applies. The inputs are the sections of the requirement file. Read each signal literally, as the back-test did, so that a score by hand and `routing:score` agree.

A **Scope bullet** is a line of the Scope section, above the "Out of scope" line, that starts with `- ` and a backticked text, with no indent: ``- `src/x.ts`: ...`` and ``- `msw` 3.0.10 in ...`` are Scope bullets. Indented sub-bullets and bullets that start with plain text are not.

| Signal | Points |
|---|---|
| **Gated**: Review is `human`, or the first backticked text of a Scope bullet starts with `.github`, `.claude`, `scripts/`, `specs/` or `CLAUDE`. Backticked text later in a bullet, or in a line that is not a Scope bullet, does not count | 3 |
| **Files**: the number of Scope bullets, each counted once however many paths it names: 4 to 6 / 7 or more | 1 / 2 |
| **Refs**: more than 3 `specs/NN` mentions in Spec references, counting each occurrence (`specs/11 §1, §10` is one; `specs/03 §3.5` and `specs/03 §3.7` are two) | 1 |
| **Extends**: the word "extends", in any case, appears anywhere in the Acceptance criteria section | 1 |
| **Size**: the first number in the Size section is above 200 (`~260 changed lines.` is 260) | 1 |
| **ACs**: 6 or more criteria (lines that start with `- **AC-` or `- **FR-`) | 1 |

The highest possible score is 10. The score is known before the builder starts, because it comes from the requirement file alone.

### 11.2 Routing

| Score | Builder |
|---|---|
| 1 to 4 | Haiku 5.5 (the default in `.claude/agents/builder.md`) |
| 5 to 10 | Sonnet 5.5 |

The orchestrator passes the model when it starts the builder. The fix round after review round 1, and CI fixes, use the same model as the first build. The fix rounds after review rounds 2 and 3 use Opus 5.5 (ADR-33). The ledger and the task log record the model of the first build, and the rework notes name the rounds Opus fixed. The effort stays `low` in all cases. The cut-off of 5 is the back-test's: scores of 5 and above averaged 2.50 rounds on Haiku, 4 and below averaged 1.82.

The orchestrator builds FR-065 and FR-066 before any other ready task (run-next-task step 3.1), so that few tasks are scored by hand and the first checkpoint has its report. Until `scripts/routing-score.mjs` is merged (FR-065), the orchestrator applies §11.1 by hand and writes the score in the ledger row.

### 11.3 Ledger

`PROGRESS.md` has a `Routing Ledger` section with one row per merged task: ID, PR, Builder (`haiku` or `sonnet`), Score (1 to 10), Rounds, Needs human (`yes` or `no`), Source. The orchestrator adds the row in the same commit as the task's other `PROGRESS.md` changes (§10). `Source` is `routed` for tasks built after this section merged and `backfill` for the rows copied from `specs/baselines/builder-routing-backtest.md`. Rounds counts reviewer runs up to and including the APPROVE, as in the Tasks table. `n/a` is allowed for a task whose PR has no reviewer comment; reports leave such rows out of every average.

Needs human is `yes` when the task's PR carried the `needs-human` label at any point, including one Justin removed so the loop could resume (`gh api repos/{owner}/{repo}/issues/<n>/events` lists the `labeled` events), and `no` otherwise. An escalated task gets its rows when its PR merges, whoever merges it. When the loop merges it, the rows go in with the task's other `PROGRESS.md` changes as above. When Justin merges it himself, the orchestrator's next run records it in a `chore/progress-<YYYY-MM-DD>` PR (run-next-task step 2.5): status `merged`, the ledger row with the score and builder from the escalation comment and Rounds counting every reviewer run on the PR, and the task-log row and rework notes (§12.2). Without these rows the checkpoints could never see a needs-human task, and the hardest tasks would drop out of the records.

### 11.4 Checkpoints

`npm run routing:report` (FR-065; until it merges, the orchestrator works out the same table by hand) reads the ledger and prints, for `routed` rows, the task count, the average rounds and the needs-human count per group, next to the `backfill` baseline. The orchestrator runs it when the ledger holds 10 more `routed` rows than at the last checkpoint, and puts the output in REPORT.md. A group's verdict:

| Group | Needs at least | `keep` when | Otherwise |
|---|---|---|---|
| Score 5 to 10, built by Sonnet | 4 tasks | average rounds at most 2.0 and needs-human on at most 1 task in 3 | `adjust` |
| Score 1 to 4, built by Haiku | 8 tasks | average rounds at most 2.4 and needs-human on at most 1 task in 3 | `adjust` |

Below the minimum, the verdict is `insufficient-data`. The thresholds are set from the back-test baseline (scores 5 to 10 on Haiku averaged 2.50 rounds; scores 1 to 4 averaged 1.82). The needs-human limit was zero until 2026-12-31. Justin loosened it (OQ-17, OQ-22) after two checkpoints said `adjust` for that reason alone, because most of those labels came from review rules since changed (`12` ADR-33) or from work the loop was not allowed to do, not from the builder model. An `adjust` verdict makes the orchestrator add an Open Question to `PROGRESS.md` with the numbers. It never changes the routing itself: moving the score cut-off, a task between models or back to one model is a `spec-change` PR that cites the report.

Rounds and needs-human labels are the only quality measures here. They do not capture builder cost, which GitHub does not show. Justin can add that from Console usage when he reviews a checkpoint.

## 12. Retro records

At the end of the project Justin runs a retro to turn this project into a reusable scaffold for autonomous builds. The retro reads the records below, so they are kept as the work happens. They follow the questions of the playbook's Phase 6 and its cost and rework fields.

### 12.1 Files

| File | Holds | Written by |
|---|---|---|
| `docs/retro/task-log.md` | One metrics row and one rework-notes block per merged task | Orchestrator, in the task's PR (run-next-task step 5.4.1) |
| `PROGRESS.md` Routing Ledger | Builder, score and rounds per task (§11.3) | Orchestrator, in the same commit |
| `docs/retro/corrections.md` | Questions raised and answered, direction changes, anomalies | Whoever records the answer or redirect, in the same PR |
| `docs/retro/skills-manifest.md` | The agents, commands, workflows and actions the project relies on, with source and version | Planner or Justin, in the PR that adds or changes one |
| `docs/retro/README.md` | What each Phase 6 question reads, what is not recorded, where the session transcripts are | Justin |

### 12.2 Task log rows

The orchestrator adds the row when it commits the task's `PROGRESS.md` change. The columns and their meaning are at the top of `docs/retro/task-log.md`. Builder and Reviewer are the models used. Loop run is `$GITHUB_RUN_ID` in the loop and `local` otherwise. Every `REQUEST_CHANGES` review adds its findings to the task's rework notes under `### FR-NNN (#PR)`, one line per finding, copied from the reviewer's comment, each with the reviewer's category tag. A field that cannot be measured says `not measured`, never an estimate.

### 12.3 Run metrics

The orchestrator cannot see its own cost, so the `loop` job of `claude.yml` writes it. After the run it adds a `Run metrics` block to the run summary: the result message's `total_cost_usd`, `num_turns`, `duration_ms`, `usage` and `modelUsage` (tokens and cost per model, which separates the builder, reviewer and orchestrator spend), and the run id. It copies those fields only: never tool output, prompts or transcripts, because the run page of a public repository is public. A missing field is `null`. The retro joins a task to its run through the Loop run column.

GitHub keeps run summaries for 90 days by default. Justin copies the blocks into `docs/retro/run-metrics.md` before the retro if the project runs longer, or raises the repository's retention.

### 12.4 Corrections

`docs/retro/corrections.md` gets a row whenever Justin answers an open question, rejects a task, changes the plan or corrects an agent: the date, the PR or session, what was misunderstood, the intent, and the suggested interview theme. The orchestrator adds it in the PR that applies the answer. An agent that Justin corrects in a session adds it to the PR it is working on, or says so in its report when it has none.

### 12.5 Transcripts

Claude Code sessions run locally are stored under `~/.claude/projects/<project path>/` as JSON lines and are deleted after the cleanup period (`cleanupPeriodDays`). Justin exports them before the retro. The loop's own transcripts are not kept (§12.3): the PR comments, the task log and the run metrics are the record of what the loop did. `docs/retro/README.md` lists the local sessions that exist.

### 12.6 Completeness check

`npm run retro:check` (FR-066) reports a gap for each merged or provisional task that has no task-log row or no ledger row, each task-log row whose task is not merged or provisional, each task with 2 or more rounds and no rework notes, and each blank cell. The orchestrator runs it at step 7 and lists the gaps in REPORT.md. It is not a CI gate. FR-066 is built early (run-next-task step 3.1), so gaps show up while the PRs they come from are fresh.

