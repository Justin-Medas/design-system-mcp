# FR-032: get_tokens tool

## Track
C

## Goal
Add the `get_tokens` tool that returns theme tokens by group and mode.

## Spec references
- specs/01 §1, §2, §3, §6
- specs/05 §2
- specs/04 §5.1, §5.3

## Scope
Create or change:
- `src/tools/get-tokens.ts`: strict input (`group` optional `TokenGroup`; `mode` optional `Mode`, default `light`), output per specs/01 §6 (`group` or `"all"`, `mode`, `muiVersion`, tokens with `group` set, in snapshot order, groups in `TokenGroup` order when `group` is omitted).
- `src/registry.ts`: add the tool to `TOOLS` at position 3.
- `tests/contract/get-tokens.memory.test.ts`, against the fixtures.

Out of scope:
- The other tools.

## Acceptance criteria
- **AC-GT-1**: `group` and `mode` return that group's tokens for that mode in snapshot order, each with `group` set.
- **AC-GT-2**: `mode` defaults to `light`.
- **AC-GT-3**: No `group`: `group: "all"` and every group's tokens in `TokenGroup` order.
- **AC-GT-4**: Light and dark differ for `palette.background.default`; every non-palette group is identical between modes.
- Extends **AC-SRV-6** (owned by FR-030) for `get_tokens`: wrong type and unknown value for `group` and for `mode`; an unknown field; non-object arguments.
- Extends **AC-SRV-8** and **AC-SRV-9** (owned by FR-030) for `get_tokens`.
- **FR-032-1**: The tool's `name`, `title` and `description` are the exact text of specs/01 §1 and §6, and each input field has its specs/01 §6 description in `inputSchema`.

## Tests
- `tests/contract/get-tokens.memory.test.ts`: `AC-GT-1 group and mode select tokens in snapshot order`, `AC-GT-2 mode defaults to light`, `AC-GT-3 no group returns all groups in TokenGroup order`, `AC-GT-4 only palette differs between modes`, `AC-SRV-6 get_tokens <case>` (one `it` per case), `AC-SRV-8 get_tokens success and error results`, `AC-SRV-9 get_tokens repeated calls are byte-identical`, `FR-032-1 get_tokens name, title and descriptions`

## Depends on
FR-016, FR-018

## Review
agent

## Visual changes
none

## Size
~200 changed lines.
