# FR-016: Server, registry and dispatcher

## Track
A

## Goal
Add `createServer` with the tool registry, `tools/list` and the `tools/call` dispatcher of specs/04 §5, plus the in-memory MCP test client.

## Spec references
- specs/04 §5, §5.1, §5.2, §5.3
- specs/01 §1, §2, §3
- specs/12 ADR-04, ADR-05

## Scope
Create:
- `src/registry.ts`: `ToolDefinition` (specs/04 §5.1), the shared annotations, and `TOOLS`, empty for now; each tool task adds its tool at its specs/01 §1 position.
- `src/server.ts`: `createServer({ data, logger, tools? })` on the low-level SDK `Server`; server info from `src/version.ts`; capabilities `{ tools: { listChanged: false } }`; the `instructions` of specs/04 §5 with the snapshot's MUI version; `tools/list` computed once (specs/04 §5.2; PQ-5 decides the `io` option for input schemas); `tools/call` steps 1 to 5 of specs/04 §5.3.
- `tests/helpers/memory-client.ts`: connects an SDK `Client` over `InMemoryTransport` to `createServer`, with helpers to call a tool and read an error body.
- Note: with SDK 1.32.2, `setRequestHandler(CallToolRequestSchema, ...)` answers non-object `arguments` with JSON-RPC error -32603 before any handler runs (checked by the planner in a scratch install). specs/01 §3.2 requires `INVALID_INPUT` with `field: "(root)"` instead, so register `tools/call` so that such arguments reach the dispatcher (for example with a request schema whose `arguments` is `unknown`). If that is not possible, stop and report.

Out of scope:
- The five tools (Tracks C, D and E) and the stdio entry (FR-017).

## Acceptance criteria
- **AC-SRV-5**: Calling an unknown tool returns a JSON-RPC `InvalidParams` error, and a following valid call succeeds.
- **AC-SRV-7**: A test-only tool that throws returns `INTERNAL` with the message of `01` §3.2, logs the stack to stderr, and the next call succeeds.
- **FR-016-1**: `tools/list` returns each registered tool in registry order with `name`, `title`, `description`, `inputSchema` and `outputSchema` (both with root `"type": "object"`) and the annotations of specs/04 §5.1, and returns the same object on every call.
- **FR-016-2**: A handler that throws `ToolError` returns that error result; a handler whose output fails its output schema returns `INTERNAL` and logs the Zod issues at `error`.
- **FR-016-3**: Invalid arguments, including the non-object arguments `"x"`, `[1]` and `5`, return `INVALID_INPUT` built from the first Zod issue (`field: "(root)"` for non-objects) without calling the handler; missing arguments are treated as `{}`.
- **FR-016-4**: The `initialize` result has server name `design-system-mcp`, the package version, capabilities `{ tools: { listChanged: false } }` and the specs/04 §5 instructions with the data's MUI version.

## Tests
- `tests/contract/dispatcher.memory.test.ts`: `AC-SRV-5 unknown tool is InvalidParams and the next call succeeds`, `AC-SRV-7 a throwing tool returns INTERNAL, logs the stack and the next call succeeds`, `FR-016-1 tools/list shape and order`, `FR-016-2 ToolError and off-contract output`, `FR-016-3 invalid and non-object arguments`, `FR-016-4 initialize result`

## Depends on
FR-003, FR-014, FR-015

## Review
agent

## Visual changes
none

## Size
~290 changed lines.
