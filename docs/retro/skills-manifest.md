# Skills manifest

What the project relies on that the playbook would call a skill, agent, plugin or tool, with source and version, as of 2026-12-13. "Built locally" items were written for this project; the retro marks which are worth promoting to the reusable scaffold. Versions of local items are their git history: `git log --follow -- <path>`.

## Built locally

| Item | Path | Role | Commits before this PR | Last changed | Promote? |
|---|---|---|---|---|---|
| builder agent | `.claude/agents/builder.md` | Implements one requirement with tests and opens a PR | 3 | 2026-12-12 | retro |
| reviewer agent | `.claude/agents/reviewer.md` | Reviews one PR against its requirement and specs | 3 | 2026-12-12 | retro |
| planner agent | `.claude/agents/planner.md` | Turns specs into requirement files and PROGRESS.md | 2 | 2026-12-12 | retro |
| run-next-task command | `.claude/commands/run-next-task.md` | Orchestrator: pick, build, CI, review, merge, report | 6 | 2026-12-12 | retro |
| Project rules | `CLAUDE.md` | Standing rules for every agent | n/a | see `git log` | retro |
| Spec set and requirement files | `specs/` | Source of truth, split into 66 small tasks | n/a | see `git log` | retro |

## External actions in the agent loop

Pinned by commit SHA in `.github/workflows/` (the SHA is the version).

| Item | Source | Version tag | Used for |
|---|---|---|---|
| anthropics/claude-code-action | github.com/anthropics/claude-code-action | v1.0.298 | Runs the orchestrator in `claude.yml` |
| actions/create-github-app-token | github.com/actions/create-github-app-token | v3.4.0 | The loop's GitHub App token (ADR-24) |
| actions/checkout, actions/setup-node, actions/upload-artifact | github.com/actions | v7.0.1, v7.2.0, v7 | CI |
| gitleaks/gitleaks-action | github.com/gitleaks/gitleaks-action | v3.0.0 | Secret scan |

## Models

| Role | Model | Set in |
|---|---|---|
| Orchestrator | Opus 5.5 | `claude.yml` `--model` |
| Reviewer, planner | Opus 5.5 | agent front matter |
| Builder | Haiku 5.5 by default, Sonnet 5.5 for tasks scoring 5 to 10 | `builder.md`, routing in specs/11 §11 |

## Plugins, skills and MCP servers installed

None are installed for the project. The server the project builds is the product, not a tool it uses.

## Dependencies that shape the process

Stryker 10.1.1 (mutation gate), Vitest 5.1.2, Playwright 1.66.0 (visual tests), listed in `package.json`. The retro checks them against their usefulness in `task-log.md` (for example how often the mutation gate drove a rework round).
