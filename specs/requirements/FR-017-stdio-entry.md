# FR-017: stdio entry point

## Track
A

## Goal
Add `src/index.ts`, which reads config, loads data, serves over stdio and handles bad data and shutdown as specs/04 §4 describes.

## Spec references
- specs/04 §4, §6, §7
- specs/00 §7 items 2 and 3

## Scope
Create:
- `src/index.ts`, starting with `#!/usr/bin/env node`: steps 1 to 6 of specs/04 §4. Data errors print one line per problem as `design-system-mcp: data error in <file>: <path>: <message>`, exit with code 1 and write nothing to stdout. Log `ready (...)` at `info`. On SIGINT, SIGTERM or stdin close, call `server.close()` and exit 0. Unhandled rejections and uncaught exceptions are logged at `error` and do not exit.
- `tests/contract/stdio.test.ts`: spawns `node dist/index.js` with `DS_MCP_DATA_DIR` pointing at `tests/fixtures/data/` and reads raw stdout lines. The session test calls every tool that `tools/list` returns, with sample arguments from a table in the test (empty until tools exist; FR-056 fills it).

Out of scope:
- The five tools, and AC-SRV-1 (FR-056).

## Acceptance criteria
- **AC-SRV-2**: The server answers `ping`, and the `initialize` result carries the server name, version and `instructions` of `04` §5.
- **AC-SRV-3**: With a missing or invalid data dir, the process exits with code 1 within 5 s, stderr names the file and the problem, and stdout is empty.
- **AC-SRV-4**: During a session that calls every registered tool, every line on stdout parses as a JSON-RPC message. (No tools are registered yet: the session runs `initialize`, `ping` and `tools/list` and calls each listed tool; FR-056 extends it to all five tools.)
- **FR-017-1**: With `DS_MCP_LOG_LEVEL=info`, stderr contains `design-system-mcp [info] ready (13 components, 3 patterns, MUI 9.6.0)` for the fixtures.
- **FR-017-2**: Closing stdin makes the process exit with code 0.

## Tests
- `tests/contract/stdio.test.ts`: `AC-SRV-2 ping and initialize result`, `AC-SRV-3 a missing data dir exits 1 within 5 s naming the file`, `AC-SRV-3 an invalid components.json exits 1 within 5 s naming the file and problem`, `AC-SRV-4 every stdout line is a JSON-RPC message during a session calling every registered tool`, `FR-017-1 ready line at info`, `FR-017-2 stdin close exits 0`

## Depends on
FR-016

## Review
agent

## Visual changes
none

## Size
~200 changed lines.
