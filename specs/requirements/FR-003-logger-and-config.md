# FR-003: Logger and configuration

## Track
A

## Goal
Add the stderr logger and the environment configuration of specs/04 §6 and §7.

## Spec references
- specs/04 §2, §6, §7
- specs/00 §7 item 3

## Scope
Create:
- `src/logger.ts`: `createLogger(level, stream?)` with `error`, `warn`, `info` and `debug`; each line is `design-system-mcp [<level>] <message>`; it writes to the given stream (stderr in production) and never to stdout.
- `src/config.ts`: a pure function that takes the environment, the working directory and the module URL (or package root) and returns `dataDir`, `logLevel` and any warning to log. It does not read `process`; only `src/index.ts` touches `process` (specs/04 §2 rule 2).

Out of scope:
- `src/index.ts` (FR-017).

## Acceptance criteria
- **AC-SRV-10**: `DS_MCP_DATA_DIR` and `DS_MCP_LOG_LEVEL` behave as `04` §6, including the fallback for an invalid log level.
- **FR-003-1**: Each logger line is `design-system-mcp [<level>] <message>` plus a newline on the given stream; messages below the configured level are dropped, with the order `error`, `warn`, `info`, `debug`.
- **FR-003-2**: The configuration result depends only on its arguments: a custom environment object decides the result whatever `process.env` holds.

## Tests
- `tests/unit/config.test.ts`: `AC-SRV-10 absolute DS_MCP_DATA_DIR is used as is`, `AC-SRV-10 relative DS_MCP_DATA_DIR resolves against the working directory`, `AC-SRV-10 default data dir is the package root data folder`, `AC-SRV-10 each valid log level is accepted`, `AC-SRV-10 log level defaults to warn`, `AC-SRV-10 an invalid log level falls back to warn with a warning`, `FR-003-2 configuration reads only its arguments`
- `tests/unit/logger.test.ts`: `FR-003-1 lines have the exact format and respect the level`

## Depends on
FR-001

## Review
agent

## Visual changes
none

## Size
~200 changed lines.
