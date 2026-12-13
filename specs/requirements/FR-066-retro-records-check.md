# FR-066: Retro records completeness check

## Track
A

## Goal
Add the script that reports which merged tasks are missing retro records (specs/11 §12.6).

## Spec references
- specs/11 §1, §10, §11.3, §12
- specs/02 §1.13
- specs/12 ADR-28

## Scope
Create or change:
- `scripts/check-retro-records.mjs` and `scripts/check-retro-records.d.mts`: an exported pure `checkRecords({ progress, taskLog })` over the text of `PROGRESS.md` and `docs/retro/task-log.md` returning the gaps as `{ id, message }` objects sorted by ID, then message; a CLI that reads both files (paths from `--progress` and `--task-log`, defaulting to the repository's), prints one `FR-NNN: message` line per gap and exits 1 on any gap.
- `package.json`: script `retro:check` with the exact command of specs/11 §1.
- `tests/fixtures/retro/`: a complete `PROGRESS.md` and task log, and one incomplete variant per gap kind.
- `tests/unit/scripts/check-retro-records.test.ts`.

Out of scope:
- Running the check in CI, and changing `run-next-task.md` (it already names the command).

## Acceptance criteria
- **AC-RT-5**: one gap per case of specs/11 §12.6.
- **AC-RT-6**: a complete fixture prints nothing and exits 0; an incomplete one prints sorted gaps, exits 1, and is byte-stable.
- **FR-066-1**: a ledger row whose Rounds is `n/a` still needs its task-log row and rework notes are not required for it.
- **FR-066-2**: a task whose Status is `todo`, `in-progress`, `in-review` or `blocked` needs no records.

## Tests
- `tests/unit/scripts/check-retro-records.test.ts`: `AC-RT-5 reports a merged task with no task-log row`, `AC-RT-5 reports a merged task with no ledger row`, `AC-RT-5 reports a task-log row for a task that is not merged`, `AC-RT-5 reports 2 or more rounds with no rework notes`, `AC-RT-5 reports a blank cell`, `AC-RT-6 complete fixture prints nothing and exits 0`, `AC-RT-6 incomplete fixture prints sorted gaps and exits 1`, `FR-066-1 n/a rounds need no rework notes`, `FR-066-2 unfinished tasks need no records`

## Depends on
FR-001

## Review
agent

## Visual changes
none

## Size
250
