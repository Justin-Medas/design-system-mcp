# FR-015: Tool errors and input-error mapping

## Track
A

## Goal
Add `ToolError`, the success and error result builders, and the mapping from the first Zod issue to the `INVALID_INPUT` error of specs/01 §3.2.

## Spec references
- specs/01 §2, §3.1, §3.2
- specs/12 ADR-05

## Scope
Create `src/errors.ts`:
- The error codes and `ToolError` (code, message, optional `field` and `suggestions`).
- Success and error result builders (specs/01 §3.1, §3.2).
- `INVALID_INPUT` from the first Zod issue for every row of the specs/01 §3.2 table, including `max_bytes` (a custom issue that carries the byte count, raised by the `validate_code` schema in FR-041) and `field: "(root)"` when the arguments are not an object.
- The `INTERNAL` message.

Out of scope:
- The dispatcher (FR-016).

## Acceptance criteria
- **FR-015-1**: A success result has `structuredContent` equal to the output and one text content equal to `JSON.stringify(output)`, and no `isError`.
- **FR-015-2**: An error result has `isError: true` and one text content equal to the compact JSON `{"error":{...}}` with `code` and `message`, `field` for `INVALID_INPUT` and `NOT_FOUND`, `rule` for `INVALID_INPUT`, and `suggestions` (0 to 10) for `NOT_FOUND` and `NO_MATCH`; it has no `structuredContent`.
- **FR-015-3**: Each row of the specs/01 §3.2 table gives its `rule` and exact `message`, checked with a sample strict schema: `required`; `type` (string, number, object); `integer`; `min_length` (after trimming); `max_length`; `min`; `max`; `enum` (values joined by `, `); `unknown_field` (`field` is the key; allowed fields listed); `max_bytes`; `invalid` for any other issue; and `field: "(root)"` for non-object arguments. The object case reads `'<field>' must be an object.`
- **FR-015-4**: The `INTERNAL` message is `Internal error in <tool name>. The server is still running; try again or report this.`

## Tests
- `tests/unit/errors.test.ts`: `FR-015-1 success result shape`, `FR-015-2 error result shape per code`, `FR-015-3 <rule> maps to its rule and message` (one `it` per table row and one for `(root)`), `FR-015-4 internal error message`

## Depends on
FR-001

## Review
agent

## Visual changes
none

## Size
~240 changed lines.
