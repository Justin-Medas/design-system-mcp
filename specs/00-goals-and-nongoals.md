# 00 Goals and non-goals

## 1. Summary

A local MCP server, written in TypeScript, that gives engineers working in a coding harness (Claude Code, Claude Desktop) what they need to build correct Material UI (MUI) React screens: which components exist, their exact props, the theme tokens, recommended screen patterns for financial apps, and a validator that checks a snippet before it is committed. The server is built end to end by an autonomous Claude Code workflow (planner, builder, reviewer) and published on GitHub as a showcase.

## 2. Purpose

1. Learn how to build an MCP server end to end.
2. Prove that an autonomous planner, builder and reviewer loop can ship a real project, with strict automated gates replacing most human review.
3. Publish the result on GitHub as a public showcase, including the agent PR history.

## 3. Users

| User | Uses the server through | Needs |
|---|---|---|
| Engineer | Claude Code or Claude Desktop, with this server added over stdio | The model picks the right components, uses real props and tokens, follows a known layout, and catches mistakes before review |
| Justin (maintainer) | GitHub: PRs, labels, `REPORT.md` | Reviews only what the gates cannot judge: specs, pattern content, eval baseline, visual changes |

Designers and PMs are not v1 users (see §6).

## 4. v1 goals

1. **Five read-only tools**: `list_components`, `get_component`, `get_tokens`, `recommend_pattern`, `validate_code` (`01`).
2. **Snapshot data**: a JSON snapshot of curated MUI components and the default theme's tokens, produced by a generator script from the pinned `@mui/material` type definitions plus a curated overlay, checked into the repo (`05`, `08`).
3. **Financial patterns**: five patterns (login, account overview, trade entry, transaction history, dashboard), drafted by agents and reviewed by Justin (`09`).
4. **Validation**: flags components and props that do not exist, prop values outside their allowed set, hard-coded colors and pixel spacing that should be tokens, and basic accessibility gaps (`06`).
5. **Local stdio server** that works in Claude Code and Claude Desktop.
6. **Showcase**: README with setup steps, a small example app built from the patterns (React, MUI, mock API through MSW), and a demo GIF of Claude Code building a screen (recorded by Justin).

## 5. Success measures

| Measure | Target |
|---|---|
| Acceptance criteria in `02` | All have tests; all green on `main` |
| Deterministic evals (`03` §2) | 100% pass |
| LLM-judged evals (`03` §3) | Baseline recorded; no later run drops more than 0.3 below it; zero hard fails |
| Mutation score | 70% or higher on changed files in every PR |
| Human time | Justin reviews specs, the five patterns, the eval baseline, visual baseline changes and `needs-human` PRs; nothing else |

## 6. Non-goals for v1

- Remote hosting or HTTP transport. Local stdio only; a hosted server is a later step.
- Designers and PMs as users, including a Microsoft Teams channel.
- End-user chat that generates UI for customers.
- Code generation inside the server. The client's model writes code; the server makes no LLM calls and no network calls.
- MCP resources, prompts, sampling or any tool that writes files.
- Design systems other than MUI, MUI X (DataGrid, date pickers, charts), `@mui/lab`, and tracking MUI releases automatically. A version bump is a normal PR that regenerates the snapshot.
- Custom themes. Tokens come from MUI's default theme (light and dark).
- Figma integration.
- A real backend for the example app (database, API, auth). It uses mock data through MSW.
- Publishing to npm. v1 runs from a clone (`12` OQ-4).
- Telemetry or usage analytics.

## 7. Constraints

1. **Offline and deterministic.** Every tool answer is computed from files loaded at startup. The same input on the same data gives byte-identical output. No clocks, no randomness, no network.
2. **Never crash on input.** Bad input returns an error result; the process keeps serving. Bad data at startup is the one case where the process exits (`04` §4).
3. **stdout is the protocol.** Nothing but MCP messages is written to stdout. Logs go to stderr.
4. **Small runtime.** Runtime dependencies are only `@modelcontextprotocol/sdk`, `zod`, `@babel/parser`, `@babel/types`.
5. **Performance budgets** (SHOULD; only the generous limits in `02` are tested): startup to ready under 1.5 s; `list_components`, `get_component`, `get_tokens`, `recommend_pattern` under 20 ms; `validate_code` on a 20 KB snippet under 250 ms.
6. **Licensing.** Snapshot text is derived from MUI's MIT-licensed type definitions and docs; the repo is MIT licensed (`12` OQ-3) and the README credits MUI.

## 8. Stack

TypeScript 6 (ESM), the official MCP TypeScript SDK (low-level `Server` API), Zod 4, Babel parser, Vitest, StrykerJS, ESLint with typescript-eslint, Playwright for the example app, the Claude Code GitHub Action for the agent loop. Exact versions: `README.md` "Pinned versions".
