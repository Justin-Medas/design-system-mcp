# Retro records

This folder and `PROGRESS.md` hold what the end-of-project retro needs to turn this project into a reusable scaffold for autonomous builds. The rules for keeping them are in specs/11 §12 and ADR-28. Nothing here is a gate.

## How this project relates to the playbook

The project did not run the playbook's interview, Brief or scale gate. The specs in `specs/` and `docs/plan.md` took the Brief's place, and Justin's answers to questions are in `PROGRESS.md` ("Answered Questions"). There is no scale-gate score. The retro should treat "where intent was unclear at the start" as the questions in `corrections.md`, and may score the gate after the fact.

## What each retro question reads

| Retro question | Where the data is | Gap |
|---|---|---|
| Where intent was unclear at the start, and how long it took to resolve | `corrections.md` §1 (raised and answered dates), `specs/12` §2 and §3, PR history of `spec/*` branches | Answer times are the PR merge times; time spent waiting is not recorded |
| Where the agent went in the wrong direction, and what fixed it | `task-log.md` rework notes, `corrections.md` §2 and §3 | Only the reviewer's view of the rework; the builder's own wrong turns are in the loop transcripts, which are not kept |
| Questions answered mid-build that the interview should have asked | `corrections.md` §1 with its suggested themes | Themes were assigned by Claude when the file was made |
| Which skills and tools earned their keep, and which were never used | `skills-manifest.md` | Usage counts are not recorded; the retro checks the repository (for example `git log -- <file>`) |
| What the scale gate got right or wrong | Not scored | See above |
| Effort sinks | `task-log.md` (Minutes, CI failed runs, Rounds), `corrections.md` §3, `gh run list --workflow claude.yml` for run durations | No time spent by Justin is recorded |
| Cost and routing (playbook "Model Routing and Cost Control") | `PROGRESS.md` Routing Ledger, `task-log.md`, `specs/11` §11 checkpoints, `specs/baselines/builder-routing-backtest.md`, per-run "Run metrics" blocks in the run summary | Every cost before the Run metrics step merged is `not measured`. Cost is per loop run, shared by the run's tasks |

## Playbook cost fields and where each lives

| Playbook field | Location |
|---|---|
| Task name and phase | `task-log.md` ID; Track in `PROGRESS.md` |
| Model used for implementation and review | `task-log.md` Builder and Reviewer |
| Token usage or cost | Run metrics in the Loop run's summary (`modelUsage` splits it by model) |
| Review rounds | `task-log.md` Rounds, `PROGRESS.md` Rounds |
| Escalated, and why | `task-log.md` Escalated; the PR's `needs-human` label and comment |
| Rework notes | `task-log.md` "Rework notes", tagged by reviewer check |

## Before the retro

1. Copy the "Run metrics" blocks from the loop runs into `docs/retro/run-metrics.md` if the project has run for more than about 80 days (GitHub keeps run summaries 90 days).
2. Export the local session transcripts (below) to a private place. Do not commit them: the repository is public and the sessions contain local paths and personal details.
3. Run `npm run retro:check` and fix the gaps.
4. Run `npm run routing:report` for the last routing verdicts.

## Local Claude Code sessions

Stored under `~/.claude/projects/<project path, with slashes as dashes>/<id>.jsonl`. Claude Code deletes them after its cleanup period (`cleanupPeriodDays` in Claude Code's settings), so export them before then. Times are UTC, from the first and last timestamped line of each file when this index was made (2026-12-13).

| Session id | First | Last | Lines with a timestamp |
|---|---|---|---|
| b0798f58-d883-47c3-98f9-237ce06f1255 | 2026-12-13 00:19 | 2026-12-13 00:29 | 65 |
| 5063cb1a-e5e8-402b-8bf5-f26e793ad1c8 | 2026-12-13 00:19 | 2026-12-13 03:46 | 1125 |
| f71e8166-68bb-42c8-b339-87dc3bd96b13 | 2026-12-13 03:52 | 2026-12-13 04:54 | 435 |
| 884471db-bfb6-4a75-90f7-65af0e935b93 | 2026-12-13 13:31 | 2026-12-13 15:27 | 536 |
| 9c6b9cad-c55f-4986-a037-db7303416dfa | 2026-12-13 13:31 | 2026-12-13 15:53 | 689 |
| a449c2c8-b298-481a-9c81-44bc117a1d09 | 2026-12-13 19:55 | 2026-12-13 20:02 | 127 |
| 056825d2-58f9-42a3-8b55-dfe0fbce1825 | 2026-12-13 20:06 | 2026-12-13 20:06 | 31 |
| e66bbea2-d7f1-4a55-bb4e-08506e3f3ba9 | 2026-12-13 20:08 | 2026-12-13 20:24 | 188 |

What each session was for is not recorded here; the first user messages in each file say. The orchestrator's sessions in GitHub Actions are not in this list and are not kept.

## Not recorded

- Builder and reviewer transcripts from the loop (public repository; see ADR-28).
- Justin's own time and review effort.
- Cost before the Run metrics step existed.
- Which Claude Code skills or plugins a local session loaded.
