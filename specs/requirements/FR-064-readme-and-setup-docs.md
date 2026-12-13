# FR-064: README and client setup docs

## Track
H

## Goal
Complete the README with setup steps for Claude Code and Claude Desktop, the configuration and the development commands, keeping the project overview it already has.

## Spec references
- specs/00 §1, §4, §6, §7 item 6
- specs/01 §1
- specs/04 §6, §8
- specs/11 §1
- specs/12 §3 (OQ-3, OQ-4)

## Scope
Create or change:
- `README.md`: it already exists, with Justin's project overview (added in a `spec-change` PR before this task). Keep its sections and wording, and change them only where they disagree with the specs. The overview already covers what the server is and who it is for, the five tools with their titles and one line each (its tool table is the one FR-064-2 checks), how the project is built by the agent loop (links to `specs/`, `CLAUDE.md` and `PROGRESS.md`), and the credit to MUI (MIT) and the repository license (MIT, OQ-3). Replace its "Status: under construction" note with the setup sections, and add: requirements (Node 26, at least 24); install and build; Claude Code and Claude Desktop setup exactly as specs/04 §8; `DS_MCP_DATA_DIR` and `DS_MCP_LOG_LEVEL` with their defaults; the development commands of specs/11 §1; the example app (`npm run app:dev`); runs from a clone, not npm (OQ-4); a marked place for the demo GIF that Justin records.
- `tests/unit/docs/readme.test.ts`.

Out of scope:
- The demo GIF (Justin's, recorded last).

## Acceptance criteria
- **FR-064-1**: The README contains the exact `claude mcp add` command and Claude Desktop JSON of specs/04 §8.
- **FR-064-2**: The README's tool table lists exactly the names and titles that `tools/list` returns, in the same order (the test reads them from the server through the in-memory client).
- **FR-064-3**: The README names both environment variables with their defaults, credits MUI, states the MIT license, and every relative link in it points to an existing file.

## Tests
- `tests/unit/docs/readme.test.ts`: `FR-064-1 client setup snippets`, `FR-064-2 tool table matches tools/list`, `FR-064-3 configuration, credits, license and links`

## Depends on
FR-030, FR-031, FR-032, FR-034, FR-041

## Review
agent

## Visual changes
none

## Size
~220 changed lines.
