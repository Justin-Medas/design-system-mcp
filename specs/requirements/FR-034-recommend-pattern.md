# FR-034: recommend_pattern tool

## Track
D

## Goal
Add the `recommend_pattern` tool on top of the pattern scoring.

## Spec references
- specs/01 §1, §2, §3, §7
- specs/07 §4
- specs/04 §5.1, §5.3

## Scope
Create or change:
- `src/tools/recommend-pattern.ts`: strict input (`need` required, trimmed, 3 to 500 characters; `limit` optional integer 1 to 5, default 3), output per specs/01 §7 with the trimmed `need` and the first `limit` ranked patterns, and `NO_MATCH` with every pattern id sorted as `suggestions` and the specs/01 §7 messages (including `No patterns are available.` with empty suggestions).
- `src/registry.ts`: add the tool to `TOOLS` at position 4.
- `tests/contract/recommend-pattern.memory.test.ts`, against the fixtures.

Out of scope:
- The five real patterns (FR-035 to FR-039).

## Acceptance criteria
- **AC-RP-1**: For every pattern and every one of its triggers, `need: <trigger>` ranks that pattern first (fixtures and `data/`). (This task covers the fixtures; FR-035 to FR-039 and FR-059 extend it to `data/`.)
- **AC-RP-2**: Every row of the fixture table in `07` §4.6 holds exactly: ids, order, scores, first `matchReason`.
- **AC-RP-3**: `limit` defaults to 3, accepts 1 to 5, rejects 0, 6 and 2.5; fewer matches return fewer results.
- **AC-RP-4**: No match gives `NO_MATCH` with all pattern ids sorted as `suggestions`; with no patterns loaded, the empty-patterns message.
- **AC-RP-6**: A `draft` pattern is returned with `status: "draft"`.
- Extends **AC-SRV-6** (owned by FR-030) for `recommend_pattern`: missing `need`; wrong type; `need` of 2 and of 501 characters; whitespace-only `need`; `limit` 0, 6, 2.5 and `"3"`; an unknown field; non-object arguments.
- Extends **AC-SRV-8** and **AC-SRV-9** (owned by FR-030) for `recommend_pattern`.
- **FR-034-1**: The tool's `name`, `title` and `description` are the exact text of specs/01 §1 and §7, and each input field has its specs/01 §7 description in `inputSchema`.
- **FR-034-2**: The output `need` is the trimmed input.

## Tests
- `tests/contract/recommend-pattern.memory.test.ts`: `AC-RP-1 every fixture trigger ranks its pattern first`, `AC-RP-2 <need> limit <n>` (one `it` per specs/07 §4.6 row), `AC-RP-3 limit default, range and fewer results`, `AC-RP-4 NO_MATCH suggestions and the empty-patterns message`, `AC-RP-6 draft status is returned`, `AC-SRV-6 recommend_pattern <case>` (one `it` per case), `AC-SRV-8 recommend_pattern success and error results`, `AC-SRV-9 recommend_pattern repeated calls are byte-identical`, `FR-034-1 recommend_pattern name, title and descriptions`, `FR-034-2 need is trimmed`

## Depends on
FR-016, FR-033

## Review
agent

## Visual changes
none

## Size
~260 changed lines.
