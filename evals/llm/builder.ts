import type Anthropic from "@anthropic-ai/sdk";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import {
  getDefaultEnvironment,
  StdioClientTransport,
} from "@modelcontextprotocol/sdk/client/stdio.js";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { typecheckFiles } from "../../tests/helpers/tsc-sandbox.js";

// specs/03 §3.3 (build) and §3.4 (automatic checks). The MCP client, the Anthropic client,
// the config and the system prompt are passed in, so tests run with stubs.

const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);

export interface BuilderConfig {
  model: string;
  effort: string;
  maxTurns: number;
  maxTokens: number;
}

export interface McpTool {
  name: string;
  description?: string;
  inputSchema: Record<string, unknown>;
}

export interface McpCallResult {
  content?: unknown;
  isError?: boolean;
  structuredContent?: unknown;
}

export interface McpToolClient {
  listTools(): Promise<{ tools: McpTool[] }>;
  callTool(params: {
    name: string;
    arguments: Record<string, unknown>;
  }): Promise<McpCallResult>;
}

export interface BuildInput {
  caseId: string;
  prompt: string;
  systemPrompt: string;
  config: BuilderConfig;
  anthropic: Pick<Anthropic, "messages">;
  mcp: McpToolClient;
}

export type HardFailReason =
  "truncated" | "turn-limit" | "no-code" | "validation" | "typecheck";

export type Outcome =
  | { status: "pass"; code: string }
  | { status: "hard-fail"; reason: HardFailReason; code?: string }
  | { status: "inconclusive" };

type Conversation =
  | { kind: "final"; text: string }
  | { kind: "truncated" }
  | { kind: "turn-limit" }
  | { kind: "refusal" };

/** Starts dist/index.js over stdio with the SDK client and returns it with a close function. */
export async function startServer(): Promise<{
  client: Client;
  close: () => Promise<void>;
}> {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [path.join(root, "dist", "index.js")],
    env: {
      ...getDefaultEnvironment(),
      DS_MCP_DATA_DIR: path.join(root, "data"),
    },
  });
  const client = new Client({ name: "design-system-evals", version: "0.0.0" });
  await client.connect(transport);
  return { client, close: () => client.close() };
}

/** Last fenced block tagged tsx in the text, or undefined. */
export function lastTsxBlock(text: string): string | undefined {
  let last: string | undefined;
  for (const match of text.matchAll(/```tsx[ \t]*\r?\n([\s\S]*?)```/g))
    last = match[1];
  return last;
}

function toAnthropicTool(tool: McpTool): Anthropic.Tool {
  const schema = Object.fromEntries(
    Object.entries(tool.inputSchema).filter(([key]) => key !== "$schema"),
  );
  return {
    name: tool.name,
    description: tool.description ?? "",
    input_schema: schema as Anthropic.Tool.InputSchema,
  };
}

function textOf(content: unknown): string {
  if (!Array.isArray(content)) return "";
  const texts: string[] = [];
  for (const block of content as Array<{ type?: unknown; text?: unknown }>) {
    if (block.type === "text" && typeof block.text === "string")
      texts.push(block.text);
  }
  return texts.join("\n");
}

async function converse(input: BuildInput): Promise<Conversation> {
  const { tools } = await input.mcp.listTools();
  const toolDefs = tools.map(toAnthropicTool);
  const messages: Anthropic.MessageParam[] = [
    { role: "user", content: input.prompt },
  ];
  for (let calls = 1; ; calls++) {
    const response = await input.anthropic.messages
      .stream({
        model: input.config.model,
        max_tokens: input.config.maxTokens,
        thinking: { type: "adaptive" },
        output_config: {
          effort: input.config.effort as Anthropic.OutputConfig["effort"],
        },
        system: input.systemPrompt,
        tools: toolDefs,
        messages: messages.slice(),
        cache_control: { type: "ephemeral" },
      })
      .finalMessage();
    if (response.stop_reason === "max_tokens") return { kind: "truncated" };
    if (response.stop_reason === "refusal") return { kind: "refusal" };
    if (response.stop_reason !== "tool_use") {
      const text = response.content
        .flatMap((block) => (block.type === "text" ? [block.text] : []))
        .join("\n");
      return { kind: "final", text };
    }
    if (calls >= input.config.maxTurns) return { kind: "turn-limit" };
    const results: Anthropic.ToolResultBlockParam[] = [];
    for (const block of response.content) {
      if (block.type !== "tool_use") continue;
      const result = await input.mcp.callTool({
        name: block.name,
        arguments: block.input as Record<string, unknown>,
      });
      results.push({
        type: "tool_result",
        tool_use_id: block.id,
        content: textOf(result.content),
        is_error: result.isError === true,
      });
    }
    messages.push({ role: "assistant", content: response.content });
    messages.push({ role: "user", content: results });
  }
}

// A second file imports the default export. tsc reports TS1192 there when Screen has no default export.
const DEFAULT_EXPORT_CHECK = "import Screen from './Screen';\nvoid Screen;\n";

async function checkCode(
  mcp: McpToolClient,
  caseId: string,
  code: string,
): Promise<Outcome> {
  const result = await mcp.callTool({
    name: "validate_code",
    arguments: { code },
  });
  const issues =
    (
      result.structuredContent as
        { issues?: Array<{ severity: string }> } | undefined
    )?.issues ?? [];
  if (
    result.isError === true ||
    issues.some((issue) => issue.severity === "error")
  ) {
    return { status: "hard-fail", reason: "validation", code };
  }
  const sandboxFile = path.join(
    root,
    ".cache",
    "eval-sandbox",
    caseId,
    "Screen.tsx",
  );
  await mkdir(path.dirname(sandboxFile), { recursive: true });
  await writeFile(sandboxFile, code);
  const diagnostics = await typecheckFiles({
    "Screen.tsx": code,
    "check.ts": DEFAULT_EXPORT_CHECK,
  });
  if (Object.values(diagnostics).flat().length > 0)
    return { status: "hard-fail", reason: "typecheck", code };
  return { status: "pass", code };
}

/** Runs one case: the tool loop (§3.3), then the automatic checks (§3.4). A refusal is retried once from the start. */
export async function buildCase(input: BuildInput): Promise<Outcome> {
  let conversation = await converse(input);
  if (conversation.kind === "refusal") conversation = await converse(input);
  if (conversation.kind === "refusal") return { status: "inconclusive" };
  if (conversation.kind === "truncated")
    return { status: "hard-fail", reason: "truncated" };
  if (conversation.kind === "turn-limit")
    return { status: "hard-fail", reason: "turn-limit" };
  const code = lastTsxBlock(conversation.text);
  if (code === undefined) return { status: "hard-fail", reason: "no-code" };
  return checkCode(input.mcp, input.caseId, code);
}
