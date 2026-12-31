# Design System MCP

A local [MCP](https://modelcontextprotocol.io) server that helps Claude Code and Claude Desktop build correct [Material UI](https://mui.com/material-ui/) (MUI 9.6.0) React screens. Claude agents write almost all of it, working in a loop that runs on its own.

Live status of the build is in [PROGRESS.md](PROGRESS.md).

## Requirements

- Node.js 26 (recommended). Node.js 24 or later is the minimum supported version.
- npm, which comes with Node.js.
- Claude Code or Claude Desktop, to use the server.

The server runs from a clone of this repository. It is not published to npm (OQ-4), so `npx` does not work.

## Install and build

```bash
git clone https://github.com/Justin-Medas/design-system-mcp.git
cd design-system-mcp
npm ci && npm run build
```

`npm run build` writes the server to `dist/index.js`. The data files are read from `data/` in the clone.

## Connect a client

Use the absolute path to `dist/index.js` in your clone.

Claude Code:

```bash
claude mcp add design-system -- node /absolute/path/to/design-system-mcp/dist/index.js
```

Claude Desktop, `claude_desktop_config.json`:

```json
{ "mcpServers": { "design-system": { "command": "node", "args": ["/absolute/path/to/design-system-mcp/dist/index.js"] } } }
```

Restart the client after you change its configuration.

## Configuration

The server reads two environment variables. It has no command-line flags in v1.

| Variable | Default | Meaning |
|---|---|---|
| `DS_MCP_DATA_DIR` | `<package root>/data` (the `data/` folder next to `dist/`) | Folder with the JSON snapshot. An absolute path, or a path relative to the current working directory |
| `DS_MCP_LOG_LEVEL` | `warn` | One of `error`, `warn`, `info`, `debug`. Any other value logs a warning and uses `warn`. Logs go to stderr |

## Development commands

| Command | What it does |
|---|---|
| `npm ci` | Install dependencies from the lockfile |
| `npm run build` | Compile the server to `dist/` |
| `npm test` | Build, then run all Vitest projects |
| `npm run test:unit` | Unit tests only |
| `npm run test:contract` | Build, then contract tests through the SDK client |
| `npm run test:data` | Data integrity and type parity tests |
| `npm run test:evals` | Deterministic eval cases |
| `npm run lint` | ESLint over the repository |
| `npm run typecheck` | TypeScript for the server and the example app |
| `npm run schemas` / `npm run schemas:check` | Regenerate or check the JSON Schemas |
| `npm run snapshot` / `npm run snapshot:check` | Regenerate or check the data snapshot |
| `npm run mutate:changed` | Mutation testing on the changed `src` files |
| `npm run check` | Everything CI checks except mutation, visual and LLM evals |
| `npm run eval:llm` | LLM-judged evals. Needs `ANTHROPIC_API_KEY` and costs money |

### Repository checks

| Command | What it does |
|---|---|
| `npm run mutate:all` | Mutation testing on all of `src` (Stryker) |
| `npm run app:build` | Build the example app |
| `npm run test:visual` | Visual tests for the example app, on the host |
| `npm run audit:prod` | `npm audit` for production dependencies, high severity and above |
| `npm run guard:baselines` | Check baseline changes against the baseline update rules |
| `npm run routing:score` | Score a requirement file for routing difficulty |
| `npm run routing:report` | Summarise the routing ledger per group |
| `npm run retro:check` | Report gaps in the retro records (not a CI gate) |

## Example app

`example-app/` is a React and MUI app that shows the five financial screen patterns over a mock API. Start it with:

```bash
npm run app:dev
```

Visual tests run in a pinned Playwright Docker image with `npm run test:visual:docker`.

<!-- DEMO GIF: Justin records this last. Placeholder: replace this comment with the GIF. -->

## Why this exists

This repository runs two experiments at once:

1. **The product.** A coding model working with a design system guesses too much. It invents props, hard-codes colors and lays out screens differently every time. This server gives the model facts instead: which components exist, their exact props, the theme tokens and proven screen layouts. It also gives the model a validator that catches mistakes before code review.
2. **The process.** Can an autonomous planner, builder and reviewer loop ship a real project, with strict automated gates doing most of the review a human would do? Agents write the code, the tests and the CI. Justin, the maintainer, writes and approves the specs and reviews only what the gates can't judge.

The repository is public as a showcase. Every agent PR, review comment and retro record is kept, so you can see how the project was built as well as what it does.

## What the server does

An engineer adds the server to Claude Code or Claude Desktop. The model then has five read-only tools:

| Tool | Title | What it answers |
|---|---|---|
| `list_components` | List components | Which MUI components the design system documents, filterable by category or text |
| `get_component` | Get component API | One component's import line, props with types, defaults and allowed values, slots, accessibility notes and examples. A typo gets "did you mean" suggestions |
| `get_tokens` | Get theme tokens | The default theme's palette, spacing, typography, breakpoints, shape and shadows, in light or dark mode |
| `recommend_pattern` | Recommend screen pattern | The best match among five financial screen patterns (login, account overview, trade entry, transaction history, dashboard), with components, layout notes and example code |
| `validate_code` | Validate MUI code | Problems in a TSX snippet: components or props that don't exist, values outside the allowed set, hard-coded colors and pixel spacing that should be tokens, and missing accessible names, each with a line, column and suggested fix |

Design choices that matter:

- **Offline and deterministic.** Every answer comes from a JSON snapshot that a generator script builds from MUI's own type definitions plus a curated overlay. The server makes no network calls and no LLM calls, and the same input always gives byte-identical output.
- **It informs, it doesn't generate.** The model in the client writes the code. The server tells it what is true and checks the result.
- **Small and local.** It's a stdio server that runs from a clone, with four runtime dependencies (the MCP SDK, Zod and the Babel parser and types).

Out of scope for v1: remote hosting, designers and PMs as users, custom themes, Figma, and publishing to npm. See [specs/00-goals-and-nongoals.md](specs/00-goals-and-nongoals.md).

## How it gets built: the agent loop

Justin and Claude wrote the specs first. The planner agent split them into small requirement files, one per pull request, and a task table in [PROGRESS.md](PROGRESS.md). From there, GitHub Actions runs the orchestrator every hour ([claude.yml](.github/workflows/claude.yml)), and it works through up to six tasks per run:

```mermaid
flowchart TD
    S["Specs<br/>(Justin approves every change)"] --> P["Planner<br/>requirement files and PROGRESS.md"]
    P --> O["Orchestrator, every hour<br/>picks the next ready task"]
    O --> B["Builder<br/>writes code and tests, opens a PR"]
    B --> CI{"CI gates"}
    CI -- "fail: fix and retry<br/>(3rd failure: needs-human)" --> B
    CI -- pass --> R{"Reviewer<br/>fresh context"}
    R -- "REQUEST_CHANGES<br/>(fix round)" --> B
    R -- "NEEDS_HUMAN or 4th rejection" --> H["needs-human<br/>Justin takes over"]
    R -- APPROVE --> M["Squash merge into integration"]
    M --> O
    M -. "release PR, Justin approves" .-> Main["main"]
```

| Agent | Model | Job | Prompt |
|---|---|---|---|
| Orchestrator | Opus 5.5 | Picks the next ready task, delegates it, waits for CI and merges. Never writes feature code | [run-next-task.md](.claude/commands/run-next-task.md) |
| Planner | Opus 5.5 | Turns specs into requirement files and the task table, and writes fix tasks when Justin rejects work | [planner.md](.claude/agents/planner.md) |
| Builder | Haiku 5.5 at low effort, or Sonnet 5.5 for harder tasks | Implements exactly one requirement with tests, runs every gate locally and opens a PR | [builder.md](.claude/agents/builder.md) |
| Reviewer | Opus 5.5, fresh context | Reviews one PR against its requirement and the specs it cites. Returns APPROVE, REQUEST_CHANGES or NEEDS_HUMAN | [reviewer.md](.claude/agents/reviewer.md) |

**Builder routing.** The orchestrator scores each requirement file from 1 to 10. The score uses signals in the file itself: whether it touches gated paths, how many files it changes, how many specs it cites, its size and its number of criteria. Tasks scoring 1 to 4 go to Haiku and tasks scoring 5 to 10 go to Sonnet. Every 10 tasks, a checkpoint compares review rounds against a back-test baseline and says whether to keep the routing or adjust it. Details are in [specs/11-ci-and-repo.md](specs/11-ci-and-repo.md) §11.

**Ground rules** for every agent are in [CLAUDE.md](CLAUDE.md). The main ones:

- One task is one requirement file and one PR of about 300 changed lines of source or fewer. Tests and generated files do not count.
- Every test that covers an acceptance criterion starts its name with the criterion's ID (`AC-VC-1 ...`), so each criterion can be traced to its test.
- No agent ever weakens a gate: no lowered thresholds, skipped tests, excluded files or disabled rules. If a gate blocks an agent, it stops and reports.
- If a requirement is ambiguous, the agent stops and asks instead of guessing. The planner decides questions that are only about delivery, such as splitting a task. Every other question goes into PROGRESS.md, Justin answers it, and the answer reaches the specs through a `spec-change` PR.
- A task is done when every statement in its criteria has a test that was seen to fail when the statement was broken, every gate is green and the reviewer approves.
- A failed review gets another fix round, and Opus makes the fixes from the second one on. Four failed reviews or three CI failures in a row get the `needs-human` label, and Justin takes over.

**Where a human stays in the loop:** spec changes (only Justin merges `spec-change` PRs; the planner may split or reorder tasks without changing their criteria), the five financial patterns (merged as provisional until Justin comments `/approve` or `/reject`), the LLM eval baseline, visual baseline changes, `needs-human` PRs, and releases from `integration` to `main`.

## Quality gates

Agents write the code and nobody reads most of it line by line, so the gates have to catch the problems a human reviewer would. Every PR runs these:

| Gate | Tooling | What it proves |
|---|---|---|
| Unit, contract and data tests | [Vitest](https://vitest.dev) | The behavior matches the specs exactly. Contract tests talk to the real server over MCP, both in memory and over stdio |
| Mutation testing | [StrykerJS](https://stryker-mutator.io), at least 70% on the changed `src` files | The tests really fail when the code breaks. Stryker plants small bugs, such as a flipped condition or a changed constant, and counts how many the tests catch. Coverage alone can't tell a test that checks behavior from one that only runs the code, and the second kind is the shortcut an agent is most likely to take |
| Visual and accessibility | [Playwright](https://playwright.dev) in a pinned Docker image, plus axe | The example app's five screens match their screenshot baselines, with no serious or critical axe violations and no console errors. Only a label-triggered workflow can write baselines, never an agent |
| Deterministic evals | Vitest | Fixed tool calls return exactly the expected answers, every time (100% pass) |
| LLM-judged evals | Claude API | Sonnet 5.5 builds five screens using only this server, and Opus 5.5 judges each one three times against a rubric. A run fails if it scores more than 0.3 below the recorded baseline or has any hard fail |
| Lint, typecheck, schemas and snapshot | ESLint, tsc, the generators in check mode | The code is clean and the generated files are up to date |
| Node 24 | Vitest on Node 24 | The server still works on the oldest supported Node |
| Security | npm audit, gitleaks, CodeQL | No high or critical advisories in production dependencies and no leaked secrets |
| Baseline guard | A script that checks the PR body | Screenshots change only when the PR declares the change in a `Visual-Changes:` line |

Some gates wait for their inputs. The visual job starts checking once the example app exists, and the LLM evals start once Justin has recorded their baseline. Until then they print a notice and pass. The full list is in [specs/02-acceptance-criteria.md](specs/02-acceptance-criteria.md) §2 and [specs/11-ci-and-repo.md](specs/11-ci-and-repo.md) §3.

## Retro records

The longer-term goal is a reusable scaffold for autonomous builds. When the project ends, a retro will look at what worked, where agents went wrong and what the loop cost. That retro needs data, so the records are kept as the work happens:

| Record | What it holds |
|---|---|
| [docs/retro/task-log.md](docs/retro/task-log.md) | One row per merged task (builder and reviewer models, review rounds, CI failures, loop run), plus every review finding, tagged by category |
| The Routing Ledger in [PROGRESS.md](PROGRESS.md) | Score, builder model and rounds for each task, which feed the routing checkpoints |
| [docs/retro/corrections.md](docs/retro/corrections.md) | Every question raised, every answer Justin gave and every change of direction |
| [docs/retro/skills-manifest.md](docs/retro/skills-manifest.md) | The agents, commands, workflows and actions the project relies on |
| Run metrics in each loop run's summary | Cost, turns and tokens per model, copied from the run's result. Never transcripts |

If something can't be measured, the record says `not measured`. It never holds an estimate. [docs/retro/README.md](docs/retro/README.md) maps each retro question to where its data lives.

## Follow along

- [PROGRESS.md](PROGRESS.md): every task with its status and dependencies, plus open questions and the log.
- [REPORT.md](REPORT.md): the orchestrator's latest report.
- [Pull requests](https://github.com/Justin-Medas/design-system-mcp/pulls?q=is%3Apr): each task's PR with the reviewer's comments.
- [Agent loop runs](https://github.com/Justin-Medas/design-system-mcp/actions/workflows/claude.yml): each run's summary and metrics.
- [specs/README.md](specs/README.md): the index of the specs, which are the source of truth.

## Repository map

| Path | What's there |
|---|---|
| `specs/` | The source of truth. Code that disagrees with a spec is wrong |
| `specs/requirements/` | One requirement file per task |
| `CLAUDE.md` | The rules every agent follows |
| `.claude/` | Agent prompts and the orchestrator command |
| `.github/workflows/` | CI, the agent loop, the nightly run and the screenshot baseline workflow |
| `src/` | The MCP server |
| `tests/` | Vitest tests and fixtures |
| `example-app/` | A React and MUI app showing the five patterns over a mock API (MSW), with Playwright tests |
| `evals/` | The LLM-judged eval harness |
| `docs/retro/` | Retro records |
| `docs/plan.md` | The original plan, kept as history |

## Stack

TypeScript 6, the MCP TypeScript SDK, Zod 4 and the Babel parser for the server. Vitest, StrykerJS, Playwright and axe for testing. Vite, React 19, MUI 9.6.0 and MSW for the example app. The [Claude Code GitHub Action](https://github.com/anthropics/claude-code-action) runs the loop. Exact versions are pinned in [specs/README.md](specs/README.md).

## License and credits

MIT, see [LICENSE](LICENSE). The component and token data come from [MUI](https://github.com/mui/material-ui)'s MIT-licensed type definitions and documentation.
