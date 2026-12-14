# Specs

These files are the source of truth for the Design System MCP server. If code and a spec disagree, the spec wins. Specs change only through a PR labeled `spec-change`, which only Justin merges.

`docs/plan.md` is the original plan. It is history: where it and these specs disagree, these specs win. The differences are listed in `12-decisions.md` §2.

## Files

| File | What it settles | Tracks |
|---|---|---|
| `00-goals-and-nongoals.md` | Why, for whom, what is in and out of v1, constraints | all |
| `01-tool-schemas.md` | The five tools: exact inputs, outputs, errors, descriptions | C, D, E |
| `02-acceptance-criteria.md` | Numbered, testable criteria; every CI gate; definition of done | all |
| `03-eval-cases.md` | Deterministic and LLM-judged evals, harness, thresholds, baseline | G |
| `04-architecture.md` | Repo layout, modules, runtime flow, config, dependencies | A |
| `05-data-model.md` | Data files, their schemas, integrity checks, test fixtures | A, B, D |
| `06-validation-rules.md` | How `validate_code` finds each issue, positions, fixes | E |
| `07-search-and-matching.md` | Text normalization, "did you mean", pattern ranking, list filter | C, D |
| `08-snapshot-generator.md` | The generator script, the curated component list, token flattening | B |
| `09-patterns.md` | The five financial patterns: required content and review | D |
| `10-example-app.md` | Example app, mock API, Playwright visual tests, baselines | F |
| `11-ci-and-repo.md` | npm scripts, workflows, gates, branches, labels, secrets | A |
| `12-decisions.md` | Architecture decisions, corrections to the plan, open questions | all |

`baselines/` holds recorded eval baselines (`03` §5). `requirements/` is written by the planner.

## Conventions

- MUST, MUST NOT, SHOULD, SHOULD NOT and MAY are used as in RFC 2119.
- References look like `06 §4.2` (file 06, section 4.2).
- Acceptance criteria have IDs like `AC-VC-3`. Requirement files cite them, and every test that covers one starts its name with the ID, for example `it('AC-VC-1 known-bad fixture reports every rule', ...)`.
- Code samples are normative unless marked "illustrative".
- Tool names, JSON keys, file names and rule names are case-sensitive.
- "Snapshot" means `data/components.json` plus `data/tokens.json`. "Fixtures" means the hand-written files under `tests/fixtures/`.

## Pinned versions

Checked against the npm registry on 2026-12-12. `package.json` pins exact versions (no `^`). Dependabot proposes updates; they go through the same gates.

| Package | Version | Used by |
|---|---|---|
| Node.js | 26.x in CI; `engines` `>=24` | everything |
| `@modelcontextprotocol/sdk` | 1.32.2 | server runtime, tests, LLM eval harness |
| `zod` | 4.6.7 | server runtime |
| `@babel/parser`, `@babel/types` | `@babel/parser` 8.1.7; `@babel/types` 8.1.6 (the latest 8.x on 2026-12-13; there is no 8.1.7) | server runtime (`validate_code`) |
| `typescript` | 6.0.3 | dev only: build, typecheck, generator, type tests |
| `@mui/material`, `@mui/icons-material` | 9.6.0 | dev only for the server; runtime for the example app |
| `@emotion/react`, `@emotion/styled` | latest 11.x | example app, typecheck sandbox |
| `react`, `react-dom` | 19.3.1 | example app, typecheck sandbox |
| `@types/react`, `@types/react-dom` | latest 19.x | generator, typecheck sandbox |
| `@types/node` | 26.6.12 (matches Node 26) | dev only: typecheck of `src/`, `scripts/`, tests and evals |
| `vitest` | 5.1.2 | tests |
| `@stryker-mutator/core`, `@stryker-mutator/vitest-runner` | 10.1.1 | mutation testing |
| `eslint` / `typescript-eslint` | 10.17.0 / 8.75.0 | lint |
| `tsx` | latest | running TypeScript scripts |
| `fast-check` | latest | property tests |
| `@anthropic-ai/sdk` | 1.20.0 | LLM eval harness only |
| `vite` / `@vitejs/plugin-react` | 8.4.2 / 6.3.1 | example app |
| `msw` | 3.0.10 | example app |
| `@playwright/test` | 1.66.0 | visual tests |
| `@axe-core/playwright` | latest | accessibility checks in the example app |
| `@fontsource/roboto` | latest | stable fonts in screenshots |

The server's runtime dependencies are only the MCP SDK, Zod and Babel. MUI is never loaded by the running server; the server reads the JSON snapshot.

## Planning notes

These are suggestions for the planner. The planner owns the final task list (CLAUDE.md, planner prompt).

| Track | Suggested tasks (each one PR, ~300 changed lines of source or less; tests and generated files do not count) |
|---|---|
| A | A1 scaffold: package, tsconfig, lint, Vitest projects, logger, config, dispatcher with an empty tool list, stdio entry, `ping` smoke (`04`). A2 Zod data schemas for components and tokens, JSON Schema generation, loader and integrity checks, component and token fixtures (`05`). A3 pattern schema and pattern fixtures, plus the code fixtures `known-good`, `known-bad`, `parse-error` (`05` §7, `06` §12). A4 `ci.yml`, mutation script, baseline guard script, Dependabot, PR template (`11`). |
| B | B1 generator: exports, props, DOM attribute sets, slots (`08` §3-4). B2 generator: tokens and token usage curation (`08` §5). B3-B5 curation overlay content, split by category (`08` §6). B6 run the generator, commit the snapshot, add `snapshot:check`, type parity and token parity tests (`02` AC-GEN). |
| C | `list_components`; `get_component` with did-you-mean; `get_tokens`. All against fixtures. |
| D | `recommend_pattern` with scoring, against fixtures. Then one task per pattern (five), each `Review: human`, last in the track. Pattern tasks depend on B6 (their components must exist in `data/`) and E5 (their code must validate clean). |
| E | E1 parser, bindings, `parse-error`, `unknown-component`, tool wiring. Then in parallel: E2 `unknown-prop` + `invalid-variant`; E3 `hardcoded-color`; E4 `hardcoded-spacing`; E5 both a11y rules. |
| F | F1 app scaffold, theme, routing, MSW handlers and mock data. F2-F6 one screen each (depend on F1 only). F7 Playwright visual and axe tests, baseline workflow, and the screen validation check AC-APP-5 (depends on F2-F6, E5, B6). |
| G | G1 deterministic eval suite and AC-DATA-5 (needs B6, E5 and the five pattern tasks, provisional is enough). G2 LLM harness with stub client tests. G3 first live run and baseline (`Review: human`; depends on G2 and the pattern tasks, not on G1). |
| H | README and client setup docs. Demo GIF is Justin's, recorded last. |

The longest chains after Track A are four tasks (E1, E2-E5, a pattern task, G1; or B1, B6, a pattern task, G1), within the planner's limit of four. Do not add a dependency that lengthens them.
