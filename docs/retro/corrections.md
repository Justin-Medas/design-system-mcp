# Corrections and mid-build decisions

Raw material for the retro (playbook Phase 6): every place the specs or the plan were unclear, wrong or changed after work started, and what Justin decided. Rule going forward (CLAUDE.md): whenever Justin answers a question, rejects a task, or redirects the project, add a row in the same PR that records it. Columns follow the playbook's retro sections.

"Suggested theme" is the discovery-interview theme (A purpose, B scope, C technology and constraints, D quality bar, E autonomy, F reference and taste) where the question would most naturally have been asked. It is a first guess made when this file was created; the retro confirms or changes it.

## 1. Questions raised and answered

Full text and answers: PROGRESS.md "Answered Questions".

| ID | Raised by | Raised | Question (first sentence) | Suggested theme |
|----|-----------|--------|---------------------------|-----------------|
| OQ-1 | spec default (specs/12 §3) | 2026-12-12 | The plan names the repo design-system-mcp; this folder is ui-component-mcp. | B |
| OQ-2 | spec default (specs/12 §3) | 2026-12-12 | LLM evals cost real money on each qualifying PR. | C |
| OQ-3 | spec default (specs/12 §3) | 2026-12-12 | License for the repo? | C |
| OQ-4 | spec default (specs/12 §3) | 2026-12-12 | Publish to npm later so users can run npx design-system-mcp? | B |
| OQ-5 | spec default (specs/12 §3) | 2026-12-12 | Should the eval builder model be Opus 5.5 instead of Sonnet 5.5? | C |
| OQ-6 | builder (FR-001) | 2026-12-13 | @types/node is not in the README "Pinned versions" table or in FR-001's dependency list, but src/version.ts reads package.json with node:fs, src/ind | C |
| OQ-7 | builder (FR-012) | 2026-12-13 | the code fixtures of specs/06 §12 (tests/fixtures/code/*.tsx, exact text required by FR-012 and specs/05 §7.4) fail the lint and typecheck gates, be | D |
| OQ-8 | builder (FR-016) | 2026-12-13 | specs/04 §5.3 registers tools/call with the server's own request schema so non-object arguments get INVALID_INPUT with field (root), and says FR-016 | C |
| OQ-9 | builder (FR-013) | 2026-12-13 | origin/task/FR-013-validator-parser-walker-style already has a commit with no PR (2fb8fbc, claude[bot], 2026-12-13 20:17 UTC, from an earlier run th | E |
| OQ-10 | builder (FR-020) | 2026-12-13 | the builder stopped before opening a PR because the diff is 461 added lines (scripts/snapshot/cli.ts 188, tests/unit/scripts/generator-cli.test.ts 272, p | D |
| OQ-11 | reviewer (FR-022) | 2026-12-13 | slot description limits conflict. | D |
| OQ-12 | orchestrator (FR-043) | 2026-12-14 | Justin merged #69 at 04:36 UTC while the round 1 REQUEST_CHANGES fixes were still open, so `integration` has FR-043 without them. | E |
| OQ-13 | builder (FR-028) | 2026-12-14 | npm run snapshot cannot write data/ because Autocomplete gets no props. | C |
| OQ-14 | builder (FR-053) | 2026-12-14 | FR-053-1 and specs/09 §2.4 need a Category (Chip) column on the Transactions screen, but the Transaction type in specs/10 §3 and example-app/src/api.t | B |
| OQ-15 | builder (FR-054) | 2026-12-14 | two gaps between FR-054 and the merged data. | F |
| OQ-16 | builder (FR-060) | 2026-12-14 | FR-060 puts in evals/llm/config.json "the price table that specs/03 §3.7 uses", but specs/03 §3.7 gives no prices. | C |
| OQ-18 | builder (FR-028) | 2026-12-15 | npm run snapshot fails integrity rule I-6, because only MUI 9.6.0's dark palette has palette.text.icon. | C |
| OQ-19 | builder (FR-060) | 2026-12-15 | specs/03 names the judge system prompt file but gives no text for it, and the rubric has anchors only for scores 5, 3 and 1. | D |
| OQ-20 | builder (FR-062) | 2026-12-31 | The FR-062 source change is about 588 lines against the requirement's ~300 and the CLAUDE.md rule 5 limit. | E |
| OQ-21 | builder (FR-029) | 2026-12-31 | AC-GEN-2's exhaustiveness check conflicts with specs/08 §4.4, which leaves a `false` member out of `values`. | D |
| OQ-17 | orchestrator (routing checkpoint) | 2026-12-14 | routing:report gives `adjust` for both groups only because of the "no needs-human" condition. | E |
| OQ-22 | orchestrator (routing checkpoint) | 2026-12-31 | The same result at the second checkpoint, with 44 rows. | E |
| PQ-1 | planner | 2026-12-12 | Fixture JSON formatting vs the 300-line task size (specs/05 intro and §7; planner size rule). | D |
| PQ-2 | planner | 2026-12-12 | The typecheck script of specs/11 §1 (... | C |
| PQ-3 | planner | 2026-12-12 | No task depends on the CI task FR-018, so the orchestrator (run-next-task step 3.1, lowest ready ID) may build it only after other ready Track A tasks | E |
| PQ-4 | planner | 2026-12-12 | AC-CI-1 asks for a failing run for every gate of specs/02 §2, but when FR-018 lands the snapshot, visual and LLM eval gates run in bootstrapping mode  | D |
| PQ-5 | planner | 2026-12-12 | Input schemas in tools/list: specs/01 §1 says z.toJSONSchema(schema, { io: "input" }), while specs/04 §5.2 says z.toJSONSchema(input). | C |
| PQ-6 | planner | 2026-12-12 | The specs/01 §3.2 message template gives '(root)' must be a object. | D |
| PQ-7 | planner | 2026-12-12 | validate_code trimming (specs/01 §2 rule 2 and §8; specs/06 §1). | B |
| PQ-8 | planner | 2026-12-12 | Spacing rounding of halfway values (specs/06 §9.3, "round to the nearest 0.5"): 10px is 1.25 and 6px is 0.75. | B |
| PQ-9 | planner | 2026-12-12 | AC-GEN-4 expects "the message of 08 §2", but specs/08 §2 gives no message text. | D |
| PQ-10 | planner | 2026-12-12 | IconButton edge: the fixture table in specs/05 §7.1 lists values: ["end", "start"], but MUI declares edge?: 'start' / 'end' / false (in v5 to v7; the  | C |
| PQ-11 | planner | 2026-12-12 | get_component NOT_FOUND details (specs/01 §5): is <input> in the message the trimmed raw input (<Buton />) or the stripped name (Buton)? | B |
| PQ-12 | planner | 2026-12-12 | Test locations for the example app (specs/02 §1.10 names none; specs/04 §9; specs/10 §1). | D |
| PQ-13 | planner | 2026-12-12 | The dashboard screen inside the shell (specs/10 §2 and §4; specs/09 §2.5): the pattern has its own AppBar and Container component="main", but the shel | D |
| PQ-14 | planner | 2026-12-12 | AC-VC-8 is assigned to Track E, but it needs the five pattern examples, and the patterns depend on the validator (specs/02 §1.8; specs/README.md plann | D |
| PQ-15 | planner | 2026-12-12 | AC-RP-7 belongs to "the last pattern task" (specs/02 §1.7), but the five pattern tasks run in parallel. | D |
| PQ-16 | planner | 2026-12-12 | The evals-llm job is enforced as soon as evals/llm/run.ts exists (specs/11 §3), so every qualifying PR runs a paid live eval, and a hard fail fails th | C |
| PQ-17 | planner | 2026-12-12 | Visual-Changes PRs and the CI wait (specs/10 §6; .claude/commands/run-next-task.md step 4): the orchestrator waits for CI and counts failures before i | E |
| PQ-18 | planner | 2026-12-12 | The baseline task FR-063 vs the builder prompt (specs/03 §5): .claude/agents/builder.md forbids running npm run eval:llm and touching specs/, and run- | E |

## 2. Direction changes by Justin

| Date | PR | Change | What the earlier plan assumed | Where it is recorded |
|------|----|--------|-------------------------------|----------------------|
| 2026-12-13 | #3 | The agent loop runs unattended in GitHub Actions | Runs started by hand or by an `@claude` mention | specs/12 ADR-22, §2 row 18 |
| 2026-12-13 | #12 | Builder moves from Sonnet to Haiku, and an optional GitHub App may push workflow files | Builder on Sonnet at low effort | specs/12 ADR-23, ADR-24, §2 row 19 |
| 2026-12-13 | #38 | Loop runs hourly with up to 6 tasks a run | Every 4 hours, up to 3 | specs/12 ADR-26, §2 row 18 |
| 2026-12-13 | #39 | FR-018 and FR-019 approved after merge as provisional | n/a | PROGRESS.md |
| 2026-12-31 | (this PR) | FR-036, FR-038 and FR-039 patterns approved after merge as provisional (`status: "approved"`, `reviewedBy: "Justin"`) | n/a | PROGRESS.md, data/patterns/ |
| 2026-12-13 | #45 | TypeScript 7.0.2 Dependabot bump reverted: it breaks `npm ci` | ADR-02 pins TypeScript 6.0.3 | specs/12 ADR-02 |
| 2026-12-13 | (this PR) | Builder routed by a 1 to 10 task score (Haiku for 1 to 4, Sonnet for 5 to 10) | One builder model for every task | specs/12 ADR-27, specs/11 §11 |
| 2026-12-13 | (this PR) | The ~300-line task size counts source only (tests, fixtures, lockfiles and generated files do not count), and a builder continues a task branch an earlier run pushed with no PR | ~300 changed lines including tests, and every builder starts a new branch from `integration` | specs/12 ADR-30, ADR-31, §2 row 21; CLAUDE.md rule 5; builder.md; planner.md |
| 2026-12-14 | (this PR) | A second `REQUEST_CHANGES` whose findings round 1 missed gets one more fix round and a third, last review instead of `needs-human`. Round 1 covers every criterion, surviving mutant and curation entry; later rounds check the earlier fixes, then the new commits, and mark each finding `(reopened)`, `(regression)` or `(missed)` | Two review rounds at most, whatever round 2 found | specs/12 ADR-32, §2 row 22; specs/02 §3; CLAUDE.md Escalation; reviewer.md; run-next-task step 5.2; README |

## 3. Anomalies to look at in the retro

- FR-018 and FR-019 merged after 3 reviewer rounds with no `needs-human` label, although CLAUDE.md says to label a task that fails review twice. Cause not checked when this was written.
- FR-014 merged with no reviewer comment on its PR (`gh pr view 21`), so its round count of 0 in PROGRESS.md is not a review result.
- The planner's `Size` estimates were below actual changed lines on most tasks (see task-log.md); CLAUDE.md asks for about 300 lines or fewer.
- Three builder-raised questions (OQ-6, OQ-7, OQ-8) each blocked a task until Justin answered; they are the cost of a spec that did not match the tools' real behavior.
- A loop run pushed FR-013's branch (2fb8fbc, 2026-12-13 20:17 UTC) and stopped without opening a PR or recording why, so FR-013 stayed `todo` until a later builder found the branch and raised OQ-9. Justin kept the commit and waived the ~300-line limit for FR-013 only. Cause of the stop not checked.

## 4. Entries added after this file was created

| Date | Source (PR, comment or session) | What was misunderstood or changed | Correct intent | Suggested theme |
|------|---------------------------------|-----------------------------------|----------------|-----------------|
| 2026-12-13 | #47 (local session) | The first draft of the routing spec left four gaps: FR-012 (#46) had no backfill rows; nothing ever wrote Needs human `yes`, so escalated tasks fell out of the records; FR-065 and FR-066 had no dependents and would be built last, leaving most tasks scored by hand; §11.1's Files, Gated, Extends and Size rules could be read more than one way, and the readings sent FR-020, FR-062 and FR-064 to different models | FR-012 backfilled; an escalated task gets its rows when its PR merges, with Needs human `yes`; FR-065 and FR-066 are built first; §11.1 defines each signal as the back-test read it (specs/11 §11, run-next-task steps 2.5, 3.1, 5.4.1, 6) | E |
| 2026-12-13 | #51 (local session) | FR-064 assumed the README would be written late in Track H, after the five tools merge, and its scope covered only setup docs. Justin needs a README now to share the project with coworkers, and it should explain the whole experiment (the agent loop, the quality gates, the retro), not only the server | `README.md` lands now with the project overview, through a `spec-change` PR. FR-064 extends it with the setup sections and keeps the overview, instead of creating the file | A |
| 2026-12-13 | local session (after #48) | The loop never ran on its schedule: no `schedule` run ever started in the repository, in nine minute-0 slots of `claude.yml` from 04:00 to 21:00 UTC. Every loop run so far was started by hand | Crons at minute 17, as GitHub advises for scheduled workflows (ADR-26, specs/11 §4) | C |
| 2026-12-13 | local session (after #48) | Loop `git push`es used the `GITHUB_TOKEN` that `actions/checkout` persisted, against specs/11 §4, so CI never ran on builder fix commits; FR-012 got through only by a later app-token commit, and FR-065 (#49) stopped approved but unmerged | Check out with `persist-credentials: false` so pushes use the app token (ADR-29) | C |
| 2026-12-13 | (this PR) | `dependabot.yml` did not encode ADR-02, so Dependabot proposed TypeScript 7.0.2 twice (#37, reverted in #45 because it breaks `npm ci`; again as #60), and each one waited for Justin | Dependabot ignores `typescript` majors, as it does `@mui/*` majors (specs/11 §2, ADR-02) | C |
| 2026-12-14 | #68 (local session) | FR-042 was escalated after review round 2 with one open finding: a one-line test change (leave `children` out of the narrowed `allowedAttributes`), while CI was green and the source had matched the specs since round 1. The two-round rule stops a task with a small residual test fix the same way as one with a real disagreement | Justin had his session apply the open fix, run the reviewer a third time and merge it, instead of answering a question or rejecting the task | E |
| 2026-12-14 | #69, #71 (local session) | FR-043 was merged by Justin after review round 1 returned REQUEST_CHANGES with 5 findings (one a spec-match bug), before any fix round; the loop had stopped mid-task and a builder later pushed the fixes to the merged branch (8c9d605) | Justin: "I may have prematurely merged". OQ-12 (a): his session landed the round 1 fixes as #71, reviewed and approved as FR-043 round 2, then restarted the loop | E |
| 2026-12-14 | #73, #76 (local session) | FR-045 and FR-024 were escalated after review round 2 with every round 1 fix in and CI green. Round 2 raised only findings round 1 could have raised on unchanged code (FR-045: four untested input names, the `htmlFor` target restriction and two no-throw guards; FR-024: the ToggleButtonGroup keyword and summary), as on FR-022 (#62). On FR-045 three more killable mutants were left that neither round listed | Justin had his session apply the round 2 fixes plus tests for the three extra mutants, merge `integration` in (FR-024 conflicted with FR-025 to FR-027 in `curation/components.json`), and merge both. A round 1 miss no longer escalates (ADR-32, this PR) | E |
| 2026-12-15 | (this PR) | OQ-15's options for the allocation bars were ticker labels or "change the mock allocation to asset classes", but every mock holding (FR-049) is a company stock, so asset classes alone would give one `Stocks 100%` bar. specs/09 §2.5 asked for asset classes while specs/10 §3 never said what the holdings are | Justin chose asset classes, then, in a follow-up, to make GLBX a bond fund and NOVA a real estate trust (Stocks 76%, Bonds 12%, Real estate 12%), with tickers and values unchanged (specs/10 §3) | F |
| 2026-12-30 | (this PR) | The nightly mutation report was never produced: all 17 scheduled runs since 2026-12-15 failed. specs/11 §4 gave `mutate:all` a `--thresholds.break 0` option that Stryker 10.1.1 does not have, FR-019 copied it, and its test only compares the workflow's text, so three review rounds did not catch a command that stops at option parsing. Two more faults were hidden behind it: `STRYKER=1` was not set, and Stryker's `// @ts-nocheck` line breaks the code fixture tests | A second config file, `stryker.report.config.mjs`, turns the threshold off for the nightly run only (specs/11 §4, §5; fix task FR-069, whose PR must show the command's output). The 70% gate on PRs does not change | C |
| 2026-12-30 | (this PR), found by the local session that fixed the nightly run (#108) | The mutation gate could not pass on any PR that changes a `src/` file the code fixture tests load. Stryker's default `disableTypeChecks` adds a line to the files it copies, which moves the exact positions AC-VC-1 checks (FR-046, #90). FR-002 was tested before those fixtures' tests existed, and no PR has changed `src/` since #90, so nothing showed it | Justin approved adding `disableTypeChecks: false` to the gate's config (specs/11 §5), with the 70% threshold unchanged. FR-070 does it, and FR-068 waits for it | D |
| 2026-12-31 | #118 (local session) | FR-038 was escalated after review round 2 for one half-done test fix, with CI green and the fix written out by the reviewer: the sixth review escalation, none of whose fixes needed a decision. FR-038-1 also said less than the spec sentence it came from ("an element with aria-live" instead of "the visible result count is in" one), and the reviewer's round 1 fix allowed "the equivalent count expression", so the builder had no exact target | Justin wants the loop to stop only for decisions that are his, and asked for a clearer definition of done. Done is now settled by break checks (specs/02 §4), a failed review gets up to three fix rounds with Opus from the second (ADR-33), and the planner decides delivery questions (ADR-34). His session applied the open #118 fix | E |
| 2026-12-31 | (this PR), planner under ADR-34 | OQ-20: FR-062's judge and runner came to about 588 lines of source, so the builder stopped with the work pushed (eca0125). The planner's FR-062 Size of ~300 had counted the runner as one unit | The planner decided it (first ADR-34 decision): split as the builder proposed. FR-062 keeps the judge and a new pure `report.ts` and continues the pushed branch; new FR-071 takes `run.ts`, the CLI flags and the `eval:llm` script, with the AC-EVAL-2 result file case and FR-062-1 moved word for word; FR-063 now depends on FR-071. Justin can reverse it | E |
| 2026-12-31 | (this PR), loop run 52905813797 | The run was asked for up to 6 tasks and ended after 8 minutes, right after it blocked FR-029, with five tasks ready. No error or permission denial. Step 7 already said to go back to step 2, but gave no condition for ending a run. Cause not confirmed: transcripts are not kept | Step 7 names the only two reasons a run may end, and the summary starts with the one that applied | E |
| 2026-12-31 | (this PR), found by the loop on #128 | The baseline workflow (FR-019) had never run before FR-055 needed it, and could not work: its container runs steps with `sh` while the scripts use bash syntax, and the Playwright image has no `gh` for the comment and label steps. FR-019's tests only compare the workflow's text, as with the nightly command (FR-069) | `bash` is the job's shell, and the `gh` steps run in a second job outside the container (specs/10 §6). Tested by a real run before merging | C |
| 2026-12-31 | (this PR), local session | Open questions waited in `PROGRESS.md`, where nothing notified Justin: OQ-18 and OQ-19 held the loop from 2026-12-15 until he answered on 2026-12-29 and 2026-12-30, while scheduled runs found nothing to do | The loop opens one issue assigned to Justin when a question is open and closes it when none is (ADR-35, run-next-task step 8) | E |
