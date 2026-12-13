# FR-056: stdio contract for all five tools

## Track
G

## Goal
Prove over stdio that the server lists exactly the five tools of specs/01 and keeps stdout clean while each is called.

## Spec references
- specs/01 §1, §4 to §8
- specs/04 §5, §5.1, §5.2
- specs/02 §1.1 (AC-SRV-1, AC-SRV-4)

## Scope
Change:
- `tests/contract/stdio.test.ts`: add the AC-SRV-1 test, and fill the sample-arguments table of FR-017 so the session calls all five tools, each with one valid and one invalid input.

Out of scope:
- Tool changes.

## Acceptance criteria
- **AC-SRV-1**: Started with `node dist/index.js` and a valid data dir, the server completes `initialize` over stdio, and `tools/list` returns exactly the five tools of `01` §1 in order, each with `title`, `description` (exact text from `01`), `inputSchema` and `outputSchema` with root `"type": "object"`, and the annotations of `04` §5.1.
- Extends **AC-SRV-4** (owned by FR-017): the session calls all five tools.

## Tests
- `tests/contract/stdio.test.ts`: `AC-SRV-1 tools/list returns the five tools in order with exact titles, descriptions, object schemas and annotations`, `AC-SRV-4 every stdout line is a JSON-RPC message during a session calling every registered tool` (existing; now all five tools)

## Depends on
FR-017, FR-030, FR-031, FR-032, FR-034, FR-041

## Review
agent

## Visual changes
none

## Size
~120 changed lines.
