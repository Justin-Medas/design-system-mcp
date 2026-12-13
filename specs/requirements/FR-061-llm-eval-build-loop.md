# FR-061: LLM eval build loop

## Track
G

## Goal
Add the eval build loop: start the server, run the model's tool loop, extract the code and apply the automatic checks, all testable with stub clients.

## Spec references
- specs/03 §3.3, §3.4, §3.9
- specs/04 §9 (sandbox)

## Scope
Create or change:
- `evals/llm/builder.ts`: starts the server with the SDK `Client` and `StdioClientTransport` (specs/03 §3.3 item 1); converts `listTools()` results to Anthropic tool definitions in server order without `$schema`; runs the manual tool loop of specs/03 §3.3 items 3 and 4 with an injectable Anthropic client; maps outcomes (`end_turn`; `max_tokens` to `truncated`; the turn limit to `turn-limit`; `refusal` retried once from the start, then `inconclusive`); extracts the last fenced `tsx` block (none: `no-code`); runs the checks of specs/03 §3.4 (`validation`, then `typecheck` with the sandbox helper of FR-006, and a missing default export as `typecheck`). The MCP client, the Anthropic client, the config and the system prompt are passed in, so tests need no network and no files from FR-060.
- `@anthropic-ai/sdk` 1.20.0 as an exact devDependency.
- `tests/unit/evals/builder.test.ts`.

Out of scope:
- The judge, the runner and the `eval:llm` script (FR-062).

## Acceptance criteria
- Extends **AC-EVAL-2** (owned by FR-060): code extraction; each hard-fail path (`truncated`, `turn-limit`, `no-code`, `validation`, `typecheck`, including a missing default export); the refusal retry followed by `inconclusive`.
- **FR-061-1**: Tool definitions keep the server order and carry `name`, `description` and `input_schema` without `$schema`; all `tool_use` blocks of one turn are answered in one user message of `tool_result` blocks whose `is_error` matches the MCP result's `isError`.
- **FR-061-2**: Each request carries `model`, `max_tokens`, `thinking: { type: "adaptive" }`, `output_config: { effort }`, the given system prompt and top-level `cache_control: { type: "ephemeral" }` (checked on the stub's recorded requests).

## Tests
- `tests/unit/evals/builder.test.ts`: `AC-EVAL-2 extracts the last tsx code block`, `AC-EVAL-2 hard fail <reason>` (one `it` per hard-fail reason), `AC-EVAL-2 a refusal is retried once, then the case is inconclusive`, `FR-061-1 tool definitions and tool results`, `FR-061-2 request parameters`

## Depends on
FR-006, FR-018

## Review
agent

## Visual changes
none

## Size
~300 changed lines, excluding `package-lock.json`.
