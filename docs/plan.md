# Design system MCP: repo skeleton and agent workflow

A single-harness Claude Code setup: Opus plans, specs and reviews; Sonnet on low effort writes the code; one fresh sub-agent per task.

## 1. Repo layout

```
design-system-mcp/
  CLAUDE.md
  PROGRESS.md
  REPORT.md                  (generated at the end)
  specs/
    00-goals-and-nongoals.md
    01-tool-schemas.md
    02-acceptance-criteria.md
    03-eval-cases.md
    requirements/
      FR-001-*.md ... FR-0NN-*.md
  .claude/
    agents/
      planner.md
      builder.md
      reviewer.md
    commands/
      run-next-task.md
  src/
  tests/
    contract/
    evals/
  .github/
    workflows/
      ci.yml
      claude.yml
    pull_request_template.md
```

## 2. CLAUDE.md

```markdown
# Project: Design System MCP Server

Goal: a remote MCP server exposing our design system (components, tokens, patterns) to engineers, designers and PMs.

## Source of truth
- specs/ is the source of truth. If code and spec disagree, the spec wins.
- Never edit anything in specs/ except in a PR labeled `spec-change`.
- One task = one functional requirement file in specs/requirements/ = one PR.

## Roles
- Orchestrator (Opus): reads PROGRESS.md, picks the next unblocked task, delegates, never writes feature code itself.
- builder (Sonnet, low effort): implements exactly one requirement with tests.
- reviewer (Opus, fresh context): reviews the PR diff against the requirement and acceptance criteria only.
- planner (Opus): turns specs into requirement files and updates PROGRESS.md.

## Rules for every task
1. Start from a fresh branch named task/FR-XXX-short-name.
2. Write or update tests first where practical.
3. Run the full test command before opening a PR. Do not open a PR with failing tests.
4. Keep the diff scoped to the requirement. No drive-by refactors.
5. If the requirement is ambiguous, stop and add a question to PROGRESS.md under Open Questions. Do not guess.
6. Update PROGRESS.md at the end of every task with status and a 3-line summary.

## Commands
- Install: <fill in>
- Test (all): <fill in>
- Lint: <fill in>
- Evals: <fill in>

## Escalation
- If a task fails review twice, label the PR `needs-human` and stop work on it.
- If CI fails three times in a row on the same task, label `needs-human` and stop.
```

## 3. Role prompts

### planner.md

```markdown
---
name: planner
description: Turns specs into small, testable requirement files and maintains PROGRESS.md
model: opus
---
You are the planner. Read everything in specs/ first.

Produce one file per functional requirement in specs/requirements/ using this shape:
- ID and title
- Track (A through H, see section 10 of the plan)
- Goal in one sentence
- Inputs and outputs (reference the tool schema)
- Acceptance criteria as a numbered, testable list
- Tests that must exist and pass (name them)
- Depends on: only the requirements this one truly cannot start without
- Review: agent or human
- Size: must be completable in one PR of roughly 300 changed lines or fewer. Split if larger.

Dependency rules:
- Depend on contracts (schemas, fixtures), never on content (generated data, drafted patterns).
- Merge schemas and fixtures in the foundation track so other tracks can start in parallel.
- After the foundation, no chain of more than 4 tasks in a row. Split or reorder to stay under it.
- Put tasks that need human review at the end of their track where possible, so few tasks wait on them.

Then create PROGRESS.md with every requirement listed as `todo`, with track, dependencies and review type.
Flag any ambiguity as an Open Question. Do not resolve ambiguity yourself.
```

### builder.md

```markdown
---
name: builder
description: Implements exactly one requirement with tests and opens a PR
model: sonnet
---
You implement exactly one requirement file given to you.

1. Read CLAUDE.md, the requirement file, and only the specs it references.
2. Create branch task/FR-XXX-short-name.
3. Write the tests named in the requirement, then the implementation.
4. Run the full test command and lint. Fix until green.
5. Open a PR using the template. Link the requirement file. List which acceptance criteria are covered by which tests.
6. Return a summary of 5 lines or fewer: what changed, what passed, anything uncertain.

Do not touch specs/. Do not refactor unrelated code. If blocked, stop and report why.
```

### reviewer.md

```markdown
---
name: reviewer
description: Reviews a PR against its requirement in a fresh context
model: opus
---
You review one PR. You have only the diff, the requirement file, and the acceptance criteria.

Check, in order:
1. Does every acceptance criterion have a test that would actually fail if the behavior broke?
2. Does the implementation match the tool schema exactly?
3. Scope: anything in the diff not required by this requirement?
4. Error handling and input validation at the tool boundary.
5. Anything that contradicts the specs.

Output one of: APPROVE, REQUEST_CHANGES (with a numbered list of specific fixes), or NEEDS_HUMAN (spec ambiguity or conflict).
Be specific. Cite files and lines. Do not nitpick style that the linter covers.
```

## 4. Orchestrator command

```markdown
---
description: Run the next ready task end to end
model: opus
---
1. Read PROGRESS.md. A task is ready when it is `todo` and every dependency is `merged` or `provisional`.
2. Among ready tasks, pick the one that the most other tasks depend on. Break ties by table order.
3. Delegate to the builder sub-agent with only the requirement file path.
4. When the PR is open and CI is green, delegate to the reviewer sub-agent with the PR number.
5. If REQUEST_CHANGES: send the numbered fixes back to a fresh builder run. Maximum 2 rounds.
6. If APPROVE and Review is `agent`: merge into integration, set the task to `merged`.
7. If APPROVE and Review is `human`: merge into integration, set the task to `provisional`, add it to the Human Review Queue, and assign the PR to Justin.
8. If NEEDS_HUMAN or the round limit is hit: label the PR `needs-human`, set the task to `blocked`, and note which tasks it holds up.
9. Never wait on a blocked or provisional task. Go back to step 1.
10. Stop when no task is ready, then generate REPORT.md listing merged, provisional and blocked tasks and what each blocked task is holding up.
```

## 5. PROGRESS.md format

```markdown
# Progress

## Tasks
| ID | Title | Track | Status | Depends on | Review | PR | Rounds |
|----|-------|-------|--------|-----------|--------|----|--------|
| FR-001 | Server scaffold and health check | A | todo | none | agent | | 0 |

Status values: todo, in-progress, in-review, provisional, merged, blocked
A dependency is satisfied by merged or provisional.

## Human Review Queue
(Provisional tasks waiting on Justin. Approve: set to merged. Reject: planner adds a fix task.)

## Blocked
(Task, reason, and the tasks it holds up.)

## Open Questions
(Anything the builder or planner could not resolve. Justin answers these.)

## Log
(One short entry per completed task: date, ID, 3-line summary.)
```

## 6. Escalation and notifications

- Label `needs-human` on a PR means the agents stopped and want you.
- Assign the PR to you when the label is applied so GitHub push or email notifies you.
- The reviewer's NEEDS\_HUMAN output goes into a PR comment with both positions stated.
- Spec questions become a PR labeled `spec-change` that only you can merge.

## 7. CI gates

- ci.yml runs lint, contract tests, and the eval suite on every PR.
- Branch protection on the integration branch requires green CI.
- Branch protection on main requires your approval. Agents never merge to main.
- Eval gate: pass rate must be at or above the threshold you set in specs/03-eval-cases.md.

## 8. Run order

1. You and Claude write specs/00 through 03.
2. Run the planner to generate requirement files and PROGRESS.md. You review those yourself before anything gets built.
3. Run the run-next-task command once to confirm the loop works end to end.
4. Then run it in batches, either by hand or through the Claude Code GitHub Action.
5. Come back to REPORT.md, the merged PRs, and any needs-human items.

## Open items for you

- Fill in the Commands section of CLAUDE.md once you pick the language and test runner.
- Set the review round cap and eval threshold to your liking.
- Decide whether the loop runs locally or through the GitHub Action first.

## 9. Setup steps for Justin

These are the one-time steps you do by hand (or by asking Claude Code) before the agent loop takes over. Commands are a starting point; check them against current GitHub and Claude Code docs as you go.

### Get ready

1. Install Node 20 or newer, Git, the GitHub CLI (`gh auth login`), and Claude Code, and sign in to Claude Code.
2. Export this doc as Markdown. It is the input Claude Code will split into real files.

### Create the repo with Claude Code

1. Make an empty folder, open Claude Code in it, and ask it to create a public GitHub repo named design-system-mcp with `gh repo create` and push an initial commit.
2. Drop the exported Markdown into the repo as docs/plan.md.
3. Ask Claude Code to turn docs/plan.md into the files in section 1: CLAUDE.md, .claude/agents/planner.md, builder.md, reviewer.md, .claude/commands/run-next-task.md, specs/00 through 03, a PROGRESS.md template, and the PR template.
4. Ask it to set up the TypeScript project: the MCP TypeScript SDK, Zod, Vitest, ESLint, StrykerJS and Playwright, then fill in the Commands section of CLAUDE.md with the real install, test, lint, mutation and eval commands.
5. Ask it to write ci.yml with every gate from specs/02. Run the test and lint commands once yourself to confirm they work on an empty project.
6. Read the files it produced, then commit to main. From here, specs/ in the repo is the source of truth and this doc is history.

### Set up GitHub

1. Create an `integration` branch from main.
2. Create the labels `needs-human` and `spec-change`.
3. Protect main: require your approval and green CI. Protect integration: require green CI.
4. Turn on CodeQL default setup, Dependabot alerts and updates, and secret scanning.
5. In Actions settings, allow GitHub Actions to create and approve pull requests.
6. In Claude Code, run `/install-github-app` to install the Claude GitHub app and add the auth secret. Confirm claude.yml landed in .github/workflows.

### Plan and review

1. In Claude Code, ask the planner agent to generate specs/requirements/ and PROGRESS.md.
2. Review every requirement file yourself: size, acceptance criteria, named tests, dependencies. This is the main point where your judgment matters.
3. Answer the Open Questions in PROGRESS.md, then merge it all through a `spec-change` PR.

### First run, then hand off

1. Run `/run-next-task` locally once on FR-001 and watch the builder, CI, reviewer and merge steps connect.
2. Fix anything in the prompts or CI that broke, through a `spec-change` PR if it touches specs.
3. Start the GitHub Action runs in batches. Check needs-human PRs as notifications arrive.
4. When the loop finishes, read REPORT.md, merge integration into main, and record the demo GIF for the README.

## 10. Task dependencies and parallel tracks

Work is split into tracks that only share a small foundation, and a task waiting on you holds up only the tasks that truly need it. The planner produces the final graph; the tracks below are the starting shape it should follow.

### Rules

1. **Depend on contracts, not content.** Schemas and small fixture files merge first. Tools are built and tested against fixtures, so they never wait on the generator script or on pattern content.
2. **Human review never blocks the build.** A task that needs your review merges to integration as `provisional` once the reviewer agent approves. `provisional` counts as done for dependencies. If you reject it, the planner adds a follow-up fix task.
3. **A stuck task blocks only its own downstream.** `blocked` (needs-human from a failed review or CI) stops the tasks that depend on it, and the orchestrator keeps going on everything else.
4. **Pick the task that unblocks the most.** Among ready tasks, the orchestrator picks the one with the most tasks waiting on it.
5. **Keep chains short.** After the foundation, no track has more than 4 tasks in a row that each depend on the one before. The planner splits or reorders tasks to keep it that way.

### Tracks

| Track | Tasks, in order | Depends on | Human review |
| --- | --- | --- | --- |
| A. Foundation | Server scaffold and health check; snapshot JSON schema plus fixtures; pattern schema plus fixtures; CI gates (lint, Stryker, security) | Nothing | None |
| B. Data | Snapshot generator script from MUI types and docs; generated snapshot | A | None |
| C. Lookup tools | list\_components; get\_component; get\_tokens | A (fixtures) | None |
| D. Patterns | recommend\_pattern tool against fixtures; drafted financial patterns (login, account overview, trade entry, transaction history, dashboard) | A | Pattern content only, merges as provisional |
| E. Validation | validate\_code: props and variants; token checks; accessibility checks | A (fixtures) | None |
| F. Example app | React and MUI app with MSW mocks; Playwright visual tests and baseline workflow | A | None |
| G. Evals | Deterministic eval harness; LLM-judged evals and baseline | C, D tool, E; LLM-judged also needs D patterns (provisional is enough) | Baseline score, after first run |
| H. Showcase | README and setup docs | C, D, E | Demo GIF is yours, recorded last |

Tracks B through F can run in any order once A is merged. G and H are the only ones that join tracks together.

## specs/00: Goals and non-goals

A local MCP server, written in TypeScript, that gives engineers in a coding harness everything they need to build correct Material UI (MUI) React screens, built end to end by an autonomous Claude Code workflow.

### Purpose

- Learn how to build an MCP server end to end.
- Prove that an autonomous planner, builder and reviewer loop can ship a real project, with strict automated gates replacing most human review.
- Publish the result on GitHub as a public showcase, including the agent PR history.

### v1 goals

1. Five tools: list components, get component details, get tokens, recommend a pattern, validate a React snippet.
2. Source data is a curated JSON snapshot of MUI components and tokens, produced by a generator script from MUI's TypeScript types and docs and checked into the repo.
3. Patterns are drafted by the agents and reviewed by Justin, focused on financial screens: login, account overview, trade entry, transaction history, dashboards.
4. Validation flags nonexistent props or variants, hardcoded colors or spacing that should be tokens, and basic accessibility issues such as inputs without labels.
5. Runs locally over stdio and works in Claude Code and Claude Desktop.
6. Showcase: README with setup steps, a small example app built with the server (React with MUI, using mock data served through MSW so screens and screenshots stay stable), and a demo GIF of Claude Code building a screen (recorded by Justin).

### Stack

- TypeScript, official MCP TypeScript SDK, Vitest.
- StrykerJS for mutation testing, Playwright for visual tests on the example app.
- Claude Code GitHub Action runs the agent loop in public.

### Non-goals for v1

- Remote hosting. Local first; a hosted HTTP server is a later step.
- Microsoft Teams channel for designers and PMs.
- End-user chat that generates UI for customers.
- Code generation inside the server. The client's model writes code; the server makes no LLM calls.
- Design systems other than MUI, and tracking MUI updates automatically.
- Figma integration.
- A real backend for the example app (database, API, auth). It uses mock data through MSW; a backend comes with remote hosting, if at all.

## specs/01: Tool schemas

Five tools, all read-only, all validated at the boundary with Zod, all answered from the JSON snapshot with no network or LLM calls.

| Tool | Input | Output |
| --- | --- | --- |
| `list_components` | `category?` (inputs, navigation, data display, feedback, layout, surfaces), `query?` text filter | Array of `{ name, category, summary }` |
| `get_component` | `name` (required, case-insensitive) | `{ name, import, summary, props: [{ name, type, default?, required, description }], variants, slots?, a11yNotes, examples: [code] }` |
| `get_tokens` | `group?` (palette, spacing, typography, breakpoints, shape, shadows), `mode?` (light, dark; default light) | `{ group, tokens: [{ path, value, usage }] }` |
| `recommend_pattern` | `need` (required, free text, e.g. "trade entry form"), `limit?` (1 to 5, default 3) | Ranked array of `{ id, name, matchReason, components: [name], layoutNotes, a11yNotes, exampleCode }` |
| `validate_code` | `code` (required, a TSX snippet, max 20 KB) | `{ valid: boolean, issues: [{ rule, severity, line, column, message, fix? }] }` |

### validate\_code rules

- `unknown-component`: an import from @mui/material that is not in the snapshot.
- `unknown-prop`: a prop the component does not accept.
- `invalid-variant`: a value outside a prop's allowed set.
- `hardcoded-color` and `hardcoded-spacing`: literal hex, rgb or px values in `sx` or `style` where a token exists.
- `a11y-missing-label`: an input with no label, aria-label or aria-labelledby.
- `a11y-icon-button-label`: an IconButton with no accessible name.
- `parse-error`: the snippet does not parse; returned as a single issue, never thrown.

### Errors

- Unknown component or pattern returns an MCP error with a "did you mean" list of the closest names.
- Invalid input returns an MCP error naming the field and the rule it broke.

### Data files

- `data/components.json`, `data/tokens.json`, `data/patterns/*.json`, each with a JSON Schema in `schemas/`.
- The generator script records the MUI version it read from.

## specs/02: Acceptance criteria

A requirement is done only when its criteria have tests and every CI gate below is green.

### Per tool

1. `list_components` returns every snapshot component with no filter, and only matching ones with `category` or `query`.
2. `get_component` returns props that match the MUI type definitions for the snapshot version, for at least Button, TextField, Select, DataGrid-free Table, Card, Dialog and AppBar.
3. `get_tokens` returns light and dark palette values that match MUI's default theme for the snapshot version.
4. `recommend_pattern` returns the expected pattern first for each pattern's own listed trigger phrases.
5. `validate_code` reports each rule in specs/01 on a known-bad fixture, and reports zero issues on every pattern's own example code.
6. Every tool rejects invalid input with a field-level error and never crashes the server.
7. The server starts over stdio and lists all five tools to a real MCP client in a smoke test.

### Pipeline gates (every PR)

| Gate | Pass condition |
| --- | --- |
| Lint and typecheck | Zero errors |
| Unit and contract tests (Vitest) | All pass |
| Mutation testing (StrykerJS) | Score of 70% or higher on files changed in the PR |
| Deterministic evals | 100% pass |
| LLM-judged evals | No drop below the recorded baseline |
| Visual tests (Playwright) | Example app screenshots match baselines |
| Snapshot guard | Builder PRs change no baseline image files |
| Security | CodeQL clean, npm audit has no high or critical findings, gitleaks finds no secrets |
| Dependencies | Dependabot enabled; its PRs go through the same gates |

### Workflow rules

- Builder prompt states up front that Stryker will mutate the code and weak tests will fail the PR.
- A requirement that changes a screen on purpose declares it; a separate workflow regenerates only those baselines, and the reviewer compares before and after images against the requirement.
- Two review rounds maximum, then `needs-human`.
- Agents merge to the integration branch only; main needs Justin's approval.

## specs/03: Eval cases

Evals prove the server helps a model build correct screens: deterministic cases must pass 100%, LLM-judged cases must not fall below their recorded baseline.

### Deterministic cases (tool level, no model)

| ID | Call | Expected |
| --- | --- | --- |
| D-01 | `recommend_pattern` "sign in screen" | `login` ranked first |
| D-02 | `recommend_pattern` "place a stock trade" | `trade-entry` ranked first |
| D-03 | `recommend_pattern` "list of recent transactions" | `transaction-history` ranked first |
| D-04 | `recommend_pattern` "account balances overview" | `account-overview` ranked first |
| D-05 | `validate_code` on a TextField with no label | One `a11y-missing-label` issue |
| D-06 | `validate_code` with `sx={{ color: '#1976d2' }}` | One `hardcoded-color` issue |
| D-07 | `validate_code` with `<Button variant="big">` | One `invalid-variant` issue |
| D-08 | `get_component` "Buton" | Error suggesting Button |

### LLM-judged cases (end to end)

A model with only this MCP server builds a screen from a prompt; the output is run through `validate_code`, typechecked, and then scored by an Opus judge against a rubric.

| ID | Prompt |
| --- | --- |
| J-01 | Build a login screen with email, password and a remember me option |
| J-02 | Build a trade entry form: symbol, buy or sell, quantity, order type, review step |
| J-03 | Build an account overview showing checking and savings balances |
| J-04 | Build a transaction history table with date filter and search |
| J-05 | Build a portfolio dashboard with holdings and a performance summary |

Rubric, 1 to 5 each: right components chosen, tokens used instead of literals, accessible, matches the recommended pattern's layout. Hard fail if the code does not typecheck or `validate_code` reports any error.

### Thresholds

- Deterministic: 100%.
- LLM-judged: baseline recorded on the first green run of the full suite; CI fails if the average score drops by more than 0.3 or any case hard fails. Judge runs 3 times per case and takes the median to reduce noise.
- Raising the baseline is a `spec-change` PR.
