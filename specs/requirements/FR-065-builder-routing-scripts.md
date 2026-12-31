# FR-065: Builder routing score and report scripts

## Track
A

## Goal
Add the scripts that score a requirement file from 1 to 10 and report how each routing group is doing against the thresholds in specs/11 §11.4.

## Spec references
- specs/11 §1, §11
- specs/02 §1.13
- specs/baselines/builder-routing-backtest.md
- specs/12 ADR-27

## Scope
Create or change:
- `scripts/routing-score.mjs` and `scripts/routing-score.d.mts`: an exported pure `scoreRequirement(text)` returning `{ score, builder }` by specs/11 §11.1 and §11.2; a CLI that takes a requirement path and prints that object as JSON on one line.
- `scripts/routing-report.mjs` and `scripts/routing-report.d.mts`: an exported pure `buildReport(ledgerText)` that parses the `Routing Ledger` table of `PROGRESS.md` and returns each group's task count, average rounds, needs-human count and verdict (`keep`, `adjust`, `insufficient-data`) per specs/11 §11.4, plus the `backfill` baseline; a CLI that reads `PROGRESS.md` (or the path given) and prints the report as Markdown.
- `package.json`: scripts `routing:score` and `routing:report` with the exact commands of specs/11 §1.
- `tests/fixtures/routing/`: copies of `specs/requirements/FR-003`, `FR-018`, `FR-019`, `FR-034`, `FR-049` and `FR-004` as they are at the commit that adds this file (named `FR-NNN.md`), and `ledger-*.md` ledger fixtures for the report tests.
- `tests/unit/scripts/routing-score.test.ts`, `tests/unit/scripts/routing-report.test.ts`.

Out of scope:
- Changing `run-next-task.md`, the planner or any requirement file.

## Acceptance criteria
- **AC-RT-1**: the scorer returns the score and builder of the back-test baseline for the six fixtures (FR-003: 1 haiku; FR-004: 2 haiku; FR-034: 4 haiku; FR-049: 4 haiku; FR-018: 5 sonnet; FR-019: 5 sonnet).
- **AC-RT-2**: each signal and cut-off is tested at its boundary.
- **AC-RT-3**: the verdict is tested at each threshold; `backfill` rows never count.
- **AC-RT-4**: both scripts are deterministic.
- **FR-065-1**: `scoreRequirement` returns `builder: "sonnet"` for a score of 5 or more and `"haiku"` for 4 or less.
- **FR-065-3**: a ledger row with Rounds `n/a` is counted in neither the task count nor the average.
- **FR-065-2**: a ledger with a missing section, a malformed row or an unknown Builder value makes `buildReport` throw an error naming the line, and the CLI prints it to stderr and exits 1.
- **FR-065-4**: `scoreRequirement` reads specs/11 §11.1 literally: an indented bullet or one that starts with plain text is not a Scope bullet; a Scope bullet naming several paths counts once; backticked text after the first in a bullet, or outside a Scope bullet, does not make a task Gated; the word match of §11.1 covers the whole Acceptance criteria section; Size is the first number of text such as `~260 changed lines.`

## Tests
- `tests/unit/scripts/routing-score.test.ts`: `AC-RT-1 scores the six baseline fixtures`, `AC-RT-2 each signal adds its points at its boundary`, `AC-RT-2 builder changes between scores 4 and 5`, `FR-065-1 routes scores of 5 or more to sonnet`, `FR-065-4 counts only Scope bullets, each once`, `FR-065-4 gates only on the first backticked text of a Scope bullet`, `FR-065-4 reads Extends and the Size number from free text`, `AC-RT-4 prints the same output twice`
- `tests/unit/scripts/routing-report.test.ts`: `AC-RT-3 reports insufficient-data below the minimum`, `AC-RT-3 keeps at exactly the average limit`, `AC-RT-3 adjusts just over the limit`, `AC-RT-3 keeps at exactly one needs-human row in three`, `AC-RT-3 adjusts just over one needs-human row in three`, `AC-RT-3 ignores backfill rows in verdicts and shows them as the baseline`, `FR-065-2 rejects a malformed ledger with the line number`, `FR-065-3 leaves n/a rounds out of counts and averages`, `AC-RT-4 prints the same report twice`

## Depends on
FR-001

## Review
agent

## Visual changes
none

## Size
300
