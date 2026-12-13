# Builder routing back-test baseline

Scored on 2026-12-13 against the 24 task PRs merged before this spec change, using the rubric in specs/11 §11. Inputs are planning-time only (requirement file text). `Rounds` is the Rounds column of PROGRESS.md at that date. FR-014 is excluded from the statistics (Rounds `n/a`): its PR has no reviewer comment, so its 0 rounds is not a review result. Builder is the model in `.claude/agents/builder.md` when the PR was created (Sonnet until PR #12 merged, Haiku after).

| ID | PR | Builder | Gated | Files | Refs | ACs | Extends | Planned size | Actual lines | Score | Tier | Rounds |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| FR-001 | #9 | sonnet | no | 5 | 3 | 5 | 0 | 300 | 8173 | 2 | medium | 1 |
| FR-002 | #16 | haiku | yes | 4 | 3 | 5 | 0 | 300 | 356 | 5 | high | 2 |
| FR-003 | #17 | haiku | no | 2 | 2 | 3 | 0 | 200 | 203 | 0 | low | 2 |
| FR-004 | #13 | haiku | no | 2 | 2 | 5 | 0 | 220 | 186 | 1 | low | 2 |
| FR-005 | #10 | sonnet | yes | 2 | 3 | 5 | 1 | 300 | 1259 | 5 | high | 2 |
| FR-006 | #11 | sonnet | no | 2 | 2 | 3 | 0 | 150 | 190 | 0 | low | 2 |
| FR-007 | #14 | haiku | no | 2 | 3 | 2 | 0 | 220 | 239 | 1 | low | 2 |
| FR-008 | #18 | haiku | no | 2 | 2 | 4 | 0 | 260 | 332 | 1 | low | 2 |
| FR-009 | #19 | haiku | no | 2 | 2 | 1 | 1 | 180 | 216 | 1 | low | 2 |
| FR-010 | #15 | haiku | no | 2 | 2 | 4 | 0 | 160 | 179 | 0 | low | 1 |
| FR-011 | #20 | haiku | yes | 3 | 3 | 3 | 2 | 240 | 501 | 5 | high | 2 |
| FR-014 | #21 | haiku | no | 2 | 2 | 4 | 0 | 300 | 644 | 1 | low | n/a |
| FR-015 | #23 | haiku | no | 1 | 2 | 4 | 0 | 240 | 434 | 1 | low | 2 |
| FR-016 | #33 | haiku | no | 3 | 3 | 6 | 0 | 290 | 435 | 2 | medium | 2 |
| FR-018 | #27 | haiku | yes | 2 | 3 | 2 | 0 | 260 | 284 | 4 | high | 3 |
| FR-019 | #32 | haiku | yes | 4 | 3 | 1 | 0 | 200 | 304 | 4 | high | 3 |
| FR-030 | #35 | haiku | no | 4 | 3 | 11 | 0 | 280 | 505 | 3 | medium | 2 |
| FR-031 | #40 | haiku | no | 3 | 3 | 6 | 2 | 250 | 417 | 3 | medium | 2 |
| FR-032 | #41 | haiku | no | 3 | 3 | 5 | 2 | 200 | 306 | 1 | low | 2 |
| FR-033 | #31 | haiku | no | 2 | 2 | 4 | 0 | 220 | 268 | 1 | low | 2 |
| FR-034 | #34 | haiku | no | 3 | 3 | 7 | 2 | 260 | 468 | 3 | medium | 2 |
| FR-047 | #42 | haiku | no | 4 | 3 | 4 | 0 | 300 | 594 | 2 | medium | 1 |
| FR-048 | #43 | haiku | no | 3 | 2 | 3 | 1 | 150 | 123 | 1 | low | 2 |
| FR-049 | #44 | haiku | no | 6 | 2 | 2 | 1 | 300 | 1628 | 3 | medium | 1 |

## Baseline by tier (Haiku builds only, FR-014 excluded)

| Tier | Tasks | Avg rounds | Approved on first review |
|---|---|---|---|
| low | 10 | 1.90 | 1 |
| medium | 6 | 1.67 | 2 |
| high | 4 | 2.50 | 0 |
| all | 20 | 1.95 | 3 |

Sonnet builds (3 tasks, too few to compare): FR-001 medium 1 rounds, FR-005 high 2 rounds, FR-006 low 2 rounds.

## What the back-test showed

- Only the `high` tier separates from the rest: 2.50 average rounds against 1.67 to 1.90. Within `low` and `medium` the score did not predict rounds, so those two tiers route the same way (Haiku) and are kept apart only to be watched.
- The `high` tier is driven by the gated-path signal. Two of its four Haiku tasks (FR-018, FR-019, both `.github/` workflows) needed three rounds; the other two needed two, which is typical for Haiku.
- Planned size understates actual changed lines (lockfiles and generated files included), so size carries one point only.
- Nearly every Haiku task needed one fix round, so "escalate on the first REQUEST_CHANGES" would send most fixes to Sonnet and is not used.
- No Sonnet build exists on a `high` task except FR-005 (2 rounds), so the back-test shows the rubric finds hard tasks; it cannot show Sonnet handles them better. specs/11 §11 sets the checkpoints that test that.
