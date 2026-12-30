# 04 Architecture

## 1. Repo layout

```
design-system-mcp/
  CLAUDE.md  PROGRESS.md  REPORT.md  README.md  LICENSE
  package.json  package-lock.json  .nvmrc  .gitignore
  tsconfig.json  tsconfig.build.json  eslint.config.js  vitest.config.ts  stryker.config.mjs  stryker.report.config.mjs
  docs/plan.md                         original plan, history only
  specs/                               source of truth (this folder)
    baselines/llm-eval-baseline.json   written by the first green eval run (03 §5)
    requirements/FR-*.md               written by the planner
  src/
    index.ts                           entry point: config, load data, connect stdio (§4)
    server.ts                          createServer({ data, logger, tools? }) -> Server (§5)
    config.ts                          reads environment variables (§6)
    logger.ts                          stderr logger (§7)
    errors.ts                          ToolError, error codes, result builders (01 §3)
    registry.ts                        ToolDefinition type and the ordered tool list (§5.1)
    version.ts                         SERVER_NAME and SERVER_VERSION (read from package.json at build)
    data/
      schemas.ts                       Zod schemas for every data file (05)
      load.ts                          loadData(dir) -> DataSet; integrity checks (05 §6)
      indexes.ts                       lookup maps built once at load (§5.4)
    tools/
      list-components.ts  get-component.ts  get-tokens.ts  recommend-pattern.ts  validate-code.ts
    search/
      normalize.ts                     07 §2
      did-you-mean.ts                  07 §3
      pattern-score.ts                 07 §4
      component-filter.ts              07 §5
    validate/
      index.ts                         validate(code, data) -> ValidationResult (06 §2)
      parse.ts  walk.ts  bindings.ts  issues.ts  color.ts  spacing.ts
      rules/
        unknown-component.ts  unknown-prop.ts  invalid-variant.ts
        hardcoded-color.ts  hardcoded-spacing.ts
        a11y-missing-label.ts  a11y-icon-button-label.ts
  data/                                shipped data (generated plus curated patterns)
    components.json  tokens.json  patterns/<id>.json
  curation/                            hand-written input to the generator (08 §6)
    components.json  token-usage.json
  schemas/                             JSON Schema, generated from src/data/schemas.ts
    components.schema.json  tokens.schema.json  pattern.schema.json  curation.schema.json  token-usage.schema.json
  scripts/
    generate-snapshot.ts  generate-schemas.ts  mutate-changed.mjs  check-baseline-guard.mjs
  tests/
    fixtures/data/                     components.json, tokens.json, patterns/*.json (05 §7)
    fixtures/code/                     known-good.tsx, known-bad.tsx, parse-error.tsx (+ .expected.json)
    helpers/                           in-memory MCP client, tsc sandbox runner
    unit/                              mirrors src/ paths
    contract/                          tools through a real MCP client
    data/                              schema checks, type parity, token parity, example typecheck
    evals/                             deterministic eval cases (03 §2)
  evals/llm/                           LLM-judged harness (03 §3)
    run.ts  builder.ts  judge.ts  score.ts  config.json
    prompts/builder-system.md  prompts/judge-system.md  rubric.md
    sandbox/tsconfig.json
  example-app/                         10
  .github/
    workflows/ci.yml  claude.yml  update-baselines.yml  nightly.yml
    dependabot.yml  pull_request_template.md
  .claude/agents/{planner,builder,reviewer}.md  .claude/commands/run-next-task.md
```

`data/` does not exist until Track B lands. Until then, tests and the stdio smoke test point the server at `tests/fixtures/data/` through `DS_MCP_DATA_DIR`.

## 2. Module rules

1. `src/validate/` and `src/search/` are pure: no `fs`, no `process`, no MCP SDK imports. All data comes in as arguments.
2. Only `src/data/load.ts` reads files. Only `src/index.ts` touches `process` (env, stdio, exit code).
3. `src/tools/*` import from `src/data`, `src/search`, `src/validate`, `src/errors` only.
4. Nothing under `src/` imports from `tests/`, `scripts/`, `evals/`, `example-app/`, or from `@mui/*`, `typescript`, `@anthropic-ai/sdk`.
5. ESLint enforces rules 1, 3 and 4 with `no-restricted-imports` overrides per folder, and `no-console` everywhere under `src/` except `logger.ts`.

## 3. TypeScript and packaging

- `package.json`: `"type": "module"`, `"bin": { "design-system-mcp": "dist/index.js" }`, `"files": ["dist", "data", "schemas", "README.md", "LICENSE"]`, `"engines": { "node": ">=24" }`, `"private": true` (not published in v1).
- `tsconfig.json` (typecheck everything: `src`, `tests`, `scripts`, `evals`; the one exclusion is `tests/fixtures/code`, see `11` §2): `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `verbatimModuleSyntax`, `isolatedModules`, `module` and `moduleResolution` `nodenext`, `target` `es2023`, `resolveJsonModule`, `skipLibCheck`.
- `tsconfig.build.json` extends it, includes only `src`, emits to `dist/` with declaration files off and source maps on.
- `src/index.ts` starts with `#!/usr/bin/env node`. Relative imports use the `.js` extension (nodenext).
- The example app is an npm workspace (`"workspaces": ["example-app"]`) with its own tsconfig (`10`).

## 4. Startup

`src/index.ts` does, in order:

1. Read config (§6).
2. `loadData(config.dataDir)` (`05` §6). On any error: write one line per problem to stderr in the form `design-system-mcp: data error in <file>: <path>: <message>`, then exit with code 1. Nothing is written to stdout.
3. `createServer({ data, logger })`.
4. Connect `StdioServerTransport` from `@modelcontextprotocol/sdk/server/stdio.js`.
5. Log `ready (<n> components, <m> patterns, MUI <version>)` at `info`.
6. On `SIGINT` or `SIGTERM`, or when stdin closes, call `server.close()` and exit 0.

Unhandled promise rejections and uncaught exceptions after startup are logged at `error` and do not exit the process (the dispatcher already contains handler failures; this is a last line of defense).

## 5. Server and dispatcher

`createServer` uses the low-level `Server` class from `@modelcontextprotocol/sdk/server/index.js`, not the high-level `McpServer`. This gives one place that controls input validation and the error format (`12` ADR-04).

- Server info: `{ name: "design-system-mcp", version: <package.json version> }`.
- Capabilities: `{ tools: { listChanged: false } }`. No resources, prompts, logging or completions.
- `instructions` (sent in the initialize result): "Design system tools for Material UI (MUI <version>) React screens. Use recommend_pattern first for a whole screen, get_component before using a component's props, get_tokens for colors, spacing and typography, and validate_code on code before you finish."

### 5.1 Tool definitions

```ts
// src/registry.ts (normative shape; names may differ only if the reviewer agrees)
export interface ToolDefinition<I extends z.ZodType, O extends z.ZodType> {
  name: string;                // 01 §1
  title: string;               // 01 §1
  description: string;         // 01, exact text per tool
  input: I;                    // z.strictObject(...)
  output: O;                   // z.object(...)
  handler: (input: z.output<I>, ctx: { data: DataSet }) => z.output<O>;  // synchronous, pure; throws ToolError
}
export const TOOLS = [listComponents, getComponent, getTokens, recommendPattern, validateCode];
```

Every tool carries the annotations `{ readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }`.

### 5.2 `tools/list`

Computed once in `createServer` and returned as is. For each tool, in `TOOLS` order: `name`, `title`, `description`, `inputSchema: z.toJSONSchema(input, { io: "input" })` (fields with defaults show as optional, `01` §1), `outputSchema: z.toJSONSchema(output)`, `annotations`. Both schemas MUST have `"type": "object"` at the root.

### 5.3 `tools/call`

The handler is registered with the server's own request schema, `z.object({ method: z.literal("tools/call"), params: z.object({ name: z.string(), arguments: z.unknown().optional() }).passthrough() })`, not the SDK's `CallToolRequestSchema`, so arguments that are not an object reach step 2 and get `INVALID_INPUT` with `field: "(root)"` (`01` §3.2).

How (`12` ADR-25): in SDK 1.32.3, `Server.setRequestHandler` wraps every `tools/call` handler in a check against the SDK's `CallToolRequestSchema` and throws `McpError` -32602 "Invalid tools/call request" before the handler runs, whatever schema is passed. So `createServer` registers `tools/call` through the base class method, bypassing that override: `Protocol.prototype.setRequestHandler.call(server, CallRequestSchema, dispatch)`, with `Protocol` imported from `@modelcontextprotocol/sdk/shared/protocol.js` and `CallRequestSchema` the schema above. The base method still checks that the `tools` capability is declared (it is, §5) and parses the request with the given schema. It also skips the SDK's `CallToolResultSchema` check of the result; steps 4 and 5 already guarantee the result shape. All other handlers (`tools/list`) use `server.setRequestHandler` as usual. This relies on SDK internals: the SDK is exact-pinned at 1.32.3 (`package.json`, `specs/README.md`), and any SDK upgrade must re-run AC-SRV-5, AC-SRV-7 and FR-016-3 and pass them before it merges.

1. Look up the tool by exact name. Not found: throw `McpError(ErrorCode.InvalidParams, "Unknown tool: <name>")`. This is the only case that produces a JSON-RPC error instead of a tool result.
2. `input.safeParse(params.arguments ?? {})`. On failure: return the `INVALID_INPUT` error result built from the first Zod issue (`01` §3.2).
3. Call the handler inside `try`. A thrown `ToolError` becomes its error result. Any other throw becomes `INTERNAL` (`01` §3.2) and is logged at `error` with the stack.
4. `output.safeParse(result)`. On failure: return `INTERNAL` and log the Zod issues at `error`. (A handler returning off-contract data is a bug; the client never sees it.)
5. Return the success result (`01` §3.1).

`createServer` accepts an optional `tools` array so tests can register a tool that throws (AC-SRV-7). Production code never passes it.

### 5.4 Indexes

`buildIndexes(data)` runs once inside `loadData` and returns, at least:

| Index | Type | Used by |
|---|---|---|
| `componentByLowerName` | `Map<string, Component>` | get_component, validate_code |
| `exportNames` | `Set<string>` | validate_code (unknown-component), get_component (uncurated message) |
| `propsByComponent` | `Map<string, Map<string, Prop>>` | unknown-prop, invalid-variant |
| `allowedAttributes` | `Map<string, Set<string>>` | unknown-prop: prop names plus every name in the component's DOM attribute sets |
| `paletteRgb` | `{ path: string; rgb: [number, number, number] }[]` | hardcoded-color fix: light mode only, opaque color values only, in snapshot order |
| `patternTerms` | per pattern: normalized triggers, trigger tokens, keyword tokens, text tokens | recommend_pattern |

## 6. Configuration

Environment variables only. No CLI flags in v1.

| Variable | Default | Rule |
|---|---|---|
| `DS_MCP_DATA_DIR` | `<package root>/data`, where package root is the parent of the folder containing `dist/index.js` (from `import.meta.url`) | Absolute, or relative to the current working directory |
| `DS_MCP_LOG_LEVEL` | `warn` | One of `error`, `warn`, `info`, `debug`. Any other value: log a warning and use `warn` |

## 7. Logging

`logger.ts` exports `createLogger(level)` with `error`, `warn`, `info`, `debug`. Each line written to stderr is `design-system-mcp [<level>] <message>`. Tool inputs are never logged above `debug` (snippets may contain user code).

## 8. Client setup (for the README, Track H)

```bash
npm ci && npm run build
claude mcp add design-system -- node /absolute/path/to/design-system-mcp/dist/index.js
```

Claude Desktop, `claude_desktop_config.json`:

```json
{ "mcpServers": { "design-system": { "command": "node", "args": ["/absolute/path/to/design-system-mcp/dist/index.js"] } } }
```

## 9. Testing layout

Vitest uses projects (`vitest.config.ts`):

| Project | Folder | Notes |
|---|---|---|
| `unit` | `tests/unit/**` | Pure functions. Fast. |
| `contract` | `tests/contract/**` | Tools through an SDK `Client`. `*.memory.test.ts` use `InMemoryTransport` from `@modelcontextprotocol/sdk/inMemory.js`; `stdio.test.ts` spawns `node dist/index.js`, so `npm test` builds first. |
| `data` | `tests/data/**` | Schema files up to date, data integrity, type parity, token parity, example typecheck. Runs `tsc` in a sandbox; allowed to take up to 60 s. |
| `evals` | `tests/evals/**` | Deterministic eval cases against `data/` (`03` §2). |

Stryker runs the `unit` project and the `contract` memory tests only (`11` §5).

Test helper `tests/helpers/tsc-sandbox.ts` writes TSX files into `.cache/tsc-sandbox/<run>/` inside the repo (gitignored, so `node_modules` resolves) with a tsconfig equal to `evals/llm/sandbox/tsconfig.json`, runs `tsc --noEmit -p`, and returns diagnostics per file. The type parity, example typecheck and LLM eval code all use it.
