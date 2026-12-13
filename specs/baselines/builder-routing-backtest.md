# Builder routing back-test baseline

Scored on 2026-12-13 against the 25 task PRs merged before this spec change, using the rubric in specs/11 §11 (score 1 to 10; 1 to 4 routes to Haiku, 5 to 10 to Sonnet). `Routed to` is what the rule would have chosen, not who built it. Inputs are planning-time only (requirement file text). `Rounds` is the Rounds column of PROGRESS.md at that date. FR-014 is excluded from the statistics (Rounds `n/a`): its PR has no reviewer comment, so its 0 rounds is not a review result. Builder is the model in `.claude/agents/builder.md` when the PR was created (Sonnet until PR #12 merged, Haiku after).

| ID | PR | Builder | Gated | Files | Refs | ACs | Extends | Planned size | Actual lines | Score (1 to 10) | Routed to | Rounds |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| FR-001 | #9 | sonnet | no | 5 | 3 | 5 | 0 | 300 | 8173 | 3 | haiku | 1 |
| FR-002 | #16 | haiku | yes | 4 | 3 | 5 | 0 | 300 | 356 | 6 | sonnet | 2 |
| FR-003 | #17 | haiku | no | 2 | 2 | 3 | 0 | 200 | 203 | 1 | haiku | 2 |
| FR-004 | #13 | haiku | no | 2 | 2 | 5 | 0 | 220 | 186 | 2 | haiku | 2 |
| FR-005 | #10 | sonnet | yes | 2 | 3 | 5 | 1 | 300 | 1259 | 6 | sonnet | 2 |
| FR-006 | #11 | sonnet | no | 2 | 2 | 3 | 0 | 150 | 190 | 1 | haiku | 2 |
| FR-007 | #14 | haiku | no | 2 | 3 | 2 | 0 | 220 | 239 | 2 | haiku | 2 |
| FR-008 | #18 | haiku | no | 2 | 2 | 4 | 0 | 260 | 332 | 2 | haiku | 2 |
| FR-009 | #19 | haiku | no | 2 | 2 | 1 | 1 | 180 | 216 | 2 | haiku | 2 |
| FR-010 | #15 | haiku | no | 2 | 2 | 4 | 0 | 160 | 179 | 1 | haiku | 1 |
| FR-011 | #20 | haiku | yes | 3 | 3 | 3 | 2 | 240 | 501 | 6 | sonnet | 2 |
| FR-012 | #46 | haiku | no | 6 | 5 | 3 | 0 | 290 | 386 | 4 | haiku | 2 |
| FR-014 | #21 | haiku | no | 2 | 2 | 4 | 0 | 300 | 644 | 2 | haiku | n/a |
| FR-015 | #23 | haiku | no | 1 | 2 | 4 | 0 | 240 | 434 | 2 | haiku | 2 |
| FR-016 | #33 | haiku | no | 3 | 3 | 6 | 0 | 290 | 435 | 3 | haiku | 2 |
| FR-018 | #27 | haiku | yes | 2 | 3 | 2 | 0 | 260 | 284 | 5 | sonnet | 3 |
| FR-019 | #32 | haiku | yes | 4 | 3 | 1 | 0 | 200 | 304 | 5 | sonnet | 3 |
| FR-030 | #35 | haiku | no | 4 | 3 | 11 | 0 | 280 | 505 | 4 | haiku | 2 |
| FR-031 | #40 | haiku | no | 3 | 3 | 6 | 2 | 250 | 417 | 4 | haiku | 2 |
| FR-032 | #41 | haiku | no | 3 | 3 | 5 | 2 | 200 | 306 | 2 | haiku | 2 |
| FR-033 | #31 | haiku | no | 2 | 2 | 4 | 0 | 220 | 268 | 2 | haiku | 2 |
| FR-034 | #34 | haiku | no | 3 | 3 | 7 | 2 | 260 | 468 | 4 | haiku | 2 |
| FR-047 | #42 | haiku | no | 4 | 3 | 4 | 0 | 300 | 594 | 3 | haiku | 1 |
| FR-048 | #43 | haiku | no | 3 | 2 | 3 | 1 | 150 | 123 | 2 | haiku | 2 |
| FR-049 | #44 | haiku | no | 6 | 2 | 2 | 1 | 300 | 1628 | 4 | haiku | 1 |

## Baseline by score (Haiku builds only, FR-014 excluded)

| Score | Tasks | Avg rounds | Approved on first review |
|---|---|---|---|
| 1 to 4 | 17 | 1.82 | 3 |
| 5 to 10 | 4 | 2.50 | 0 |
| all | 21 | 1.95 | 3 |

Sonnet builds (3 tasks, too few to compare): FR-001 (score 3) 1 round, FR-005 (score 6) 2 rounds, FR-006 (score 1) 2 rounds.

## What the back-test showed

- Only scores of 5 and above separate from the rest: 2.50 average rounds against 1.82. Below 5 the score did not predict rounds, so the cut-off sits at 5.
- Scores of 5 and above are driven by the gated-path signal. Two of its four Haiku tasks (FR-018, FR-019, both `.github/` workflows) needed three rounds; the other two needed two, which is typical for Haiku.
- Planned size understates actual changed lines (lockfiles and generated files included), so size carries one point only.
- Nearly every Haiku task needed one fix round, so "escalate on the first REQUEST_CHANGES" would send most fixes to Sonnet and is not used.
- No Sonnet build exists on a task scoring 5 or more except FR-005 (2 rounds), so the back-test shows the rubric finds hard tasks; it cannot show Sonnet handles them better. specs/11 §11 sets the checkpoints that test that.
