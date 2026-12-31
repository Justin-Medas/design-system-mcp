import type Anthropic from "@anthropic-ai/sdk";
import { rm, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import {
  buildCase,
  lastTsxBlock,
  type BuilderConfig,
  type McpCallResult,
  type McpTool,
} from "../../../evals/llm/builder.js";

// These tests run the TypeScript compiler, which can pass Vitest's 5 s default on a busy CI machine.
const SLOW_TEST_MS = 60_000;

// Stub Anthropic client: returns the recorded replies in order and records every request.
type Reply = Partial<Anthropic.Message> & { stop_reason: string };

function message(
  stop_reason: string,
  text: string | null,
  extra: Array<Record<string, unknown>> = [],
): Reply {
  const content = [
    ...(text === null ? [] : [{ type: "text", text }]),
    ...extra,
  ];
  return { stop_reason, content } as unknown as Reply;
}

function anthropicStub(replies: Reply[]): {
  anthropic: Pick<Anthropic, "messages">;
  requests: Array<Record<string, unknown>>;
} {
  const requests: Array<Record<string, unknown>> = [];
  let next = 0;
  const anthropic = {
    messages: {
      stream: (params: Record<string, unknown>) => {
        requests.push(params);
        const reply = replies[next++];
        if (reply === undefined) throw new Error("unexpected model call");
        return { finalMessage: () => Promise.resolve(reply) };
      },
    },
  } as unknown as Pick<Anthropic, "messages">;
  return { anthropic, requests };
}

interface Call {
  name: string;
  arguments: Record<string, unknown>;
}

// Stub MCP client: lists the given tools and answers calls with the given handler.
function mcpStub(
  tools: McpTool[],
  handler: (call: Call) => McpCallResult = () => ({
    structuredContent: { valid: true, issues: [] },
  }),
): {
  mcp: {
    listTools: () => Promise<{ tools: McpTool[] }>;
    callTool: (c: Call) => Promise<McpCallResult>;
  };
  calls: Call[];
} {
  const calls: Call[] = [];
  return {
    calls,
    mcp: {
      listTools: () => Promise.resolve({ tools }),
      callTool: (call: Call) => {
        calls.push(call);
        return Promise.resolve(handler(call));
      },
    },
  };
}

const config: BuilderConfig = {
  model: "claude-test",
  effort: "medium",
  maxTurns: 3,
  maxTokens: 1000,
};
const GOOD = "export default function Screen() {\n  return null;\n}\n";
const withCode = (code: string): string =>
  "Here it is.\n\n```tsx\n" + code + "```\n";
const CASE_ID = "test-case";
const sandboxDir = fileURLToPath(
  new URL(`../../../.cache/eval-sandbox/${CASE_ID}`, import.meta.url),
);

afterEach(async () => {
  await rm(sandboxDir, { recursive: true, force: true });
});

function run(
  replies: Reply[],
  options: { mcp?: ReturnType<typeof mcpStub>; maxTurns?: number } = {},
) {
  const stub = anthropicStub(replies);
  const mcp = options.mcp ?? mcpStub([]);
  const outcome = buildCase({
    caseId: CASE_ID,
    prompt: "Build a login screen.",
    systemPrompt: "SYS",
    config: { ...config, maxTurns: options.maxTurns ?? config.maxTurns },
    anthropic: stub.anthropic,
    mcp: mcp.mcp,
  });
  return { outcome, requests: stub.requests, calls: mcp.calls };
}

describe("AC-EVAL-2 code extraction", () => {
  it("AC-EVAL-2 extracts the last tsx code block", async () => {
    const text =
      "```tsx\nconst first = 1;\n```\nthen\n```ts\nconst ignored = 2;\n```\n```tsx\n" +
      GOOD +
      "```\n";
    expect(lastTsxBlock(text)).toBe(GOOD);
    expect(lastTsxBlock("no code here")).toBeUndefined();
    const { outcome } = run([message("end_turn", text)]);
    expect(await outcome).toEqual({ status: "pass", code: GOOD });
  }, SLOW_TEST_MS);
});

describe("AC-EVAL-2 hard fails", () => {
  it("AC-EVAL-2 hard fail truncated", async () => {
    const { outcome } = run([message("max_tokens", "partial")]);
    expect(await outcome).toEqual({ status: "hard-fail", reason: "truncated" });
  });

  it("AC-EVAL-2 hard fail turn-limit", async () => {
    const toolUse = message("tool_use", null, [
      { type: "tool_use", id: "t1", name: "list", input: {} },
    ]);
    const { outcome, requests } = run([toolUse, toolUse], { maxTurns: 2 });
    expect(await outcome).toEqual({
      status: "hard-fail",
      reason: "turn-limit",
    });
    expect(requests).toHaveLength(2);
  });

  it("AC-EVAL-2 hard fail no-code", async () => {
    const { outcome } = run([message("end_turn", "I could not finish.")]);
    expect(await outcome).toEqual({ status: "hard-fail", reason: "no-code" });
  });

  it("AC-EVAL-2 hard fail validation", async () => {
    const mcp = mcpStub([], () => ({
      structuredContent: { valid: false, issues: [{ severity: "error" }] },
    }));
    const { outcome, calls } = run([message("end_turn", withCode(GOOD))], {
      mcp,
    });
    expect(await outcome).toEqual({
      status: "hard-fail",
      reason: "validation",
      code: GOOD,
    });
    expect(calls).toEqual([
      { name: "validate_code", arguments: { code: GOOD } },
    ]);
  });

  it("AC-EVAL-2 hard fail validation when the validate call is an error", async () => {
    const mcp = mcpStub([], () => ({ isError: true }));
    const { outcome } = run([message("end_turn", withCode(GOOD))], { mcp });
    expect(await outcome).toEqual({
      status: "hard-fail",
      reason: "validation",
      code: GOOD,
    });
  });

  it("AC-EVAL-2 validation warnings do not hard fail", async () => {
    const mcp = mcpStub([], () => ({
      structuredContent: { valid: true, issues: [{ severity: "warning" }] },
    }));
    const { outcome } = run([message("end_turn", withCode(GOOD))], { mcp });
    expect(await outcome).toEqual({ status: "pass", code: GOOD });
  }, SLOW_TEST_MS);

  it("AC-EVAL-2 hard fail typecheck", async () => {
    const bad =
      'export default function Screen() {\n  const n: number = "x";\n  return null;\n}\n';
    const { outcome } = run([message("end_turn", withCode(bad))]);
    expect(await outcome).toEqual({
      status: "hard-fail",
      reason: "typecheck",
      code: bad,
    });
  }, SLOW_TEST_MS);

  it("AC-EVAL-2 hard fail typecheck when there is no default export", async () => {
    const named = "export function Screen() {\n  return null;\n}\n";
    const { outcome } = run([message("end_turn", withCode(named))]);
    expect(await outcome).toEqual({
      status: "hard-fail",
      reason: "typecheck",
      code: named,
    });
  }, SLOW_TEST_MS);

  it("AC-EVAL-2 hard fail typecheck when only a comment says export default", async () => {
    const commented =
      "// TODO export default later\nexport function Screen() {\n  return null;\n}\n";
    const { outcome } = run([message("end_turn", withCode(commented))]);
    expect(await outcome).toEqual({
      status: "hard-fail",
      reason: "typecheck",
      code: commented,
    });
  }, SLOW_TEST_MS);

  it("AC-EVAL-2 an export specifier named default passes", async () => {
    const specifier =
      "function Screen() {\n  return null;\n}\nexport { Screen as default };\n";
    const { outcome } = run([message("end_turn", withCode(specifier))]);
    expect(await outcome).toEqual({ status: "pass", code: specifier });
  }, SLOW_TEST_MS);

  it("AC-EVAL-2 writes the extracted code to the eval sandbox before the checks", async () => {
    const { outcome } = run([message("end_turn", withCode(GOOD))]);
    expect(await outcome).toEqual({ status: "pass", code: GOOD });
    const written = await readFile(`${sandboxDir}/Screen.tsx`, "utf8");
    expect(written).toBe(GOOD);
  }, SLOW_TEST_MS);

  it("AC-EVAL-2 a refusal is retried once, then the case is inconclusive", async () => {
    const refusal = message("refusal", null);
    const { outcome, requests } = run([refusal, refusal]);
    expect(await outcome).toEqual({ status: "inconclusive" });
    expect(requests).toHaveLength(2);
    expect(requests[1]).toEqual(requests[0]);
  });

  it("AC-EVAL-2 a refusal followed by a normal reply is retried and passes", async () => {
    const { outcome, requests } = run([
      message("refusal", null),
      message("end_turn", withCode(GOOD)),
    ]);
    expect(await outcome).toEqual({ status: "pass", code: GOOD });
    expect(requests).toHaveLength(2);
  }, SLOW_TEST_MS);
});

describe("FR-061-1 tool loop", () => {
  it("FR-061-1 tool definitions and tool results", async () => {
    const tools: McpTool[] = [
      {
        name: "beta",
        description: "Second by name",
        inputSchema: { $schema: "x", type: "object", properties: {} },
      },
      {
        name: "alpha",
        description: "First by name",
        inputSchema: { type: "object", properties: { q: { type: "string" } } },
      },
    ];
    const toolUse = message("tool_use", null, [
      { type: "tool_use", id: "t1", name: "alpha", input: { q: "a" } },
      { type: "tool_use", id: "t2", name: "beta", input: {} },
    ]);
    const mcp = mcpStub(tools, (call) =>
      call.name === "alpha"
        ? { content: [{ type: "text", text: "ok" }], isError: false }
        : { content: [{ type: "text", text: "bad" }], isError: true },
    );
    const { outcome, requests, calls } = run(
      [toolUse, message("end_turn", "no code")],
      { mcp },
    );

    expect(await outcome).toEqual({ status: "hard-fail", reason: "no-code" });
    expect(requests[0]?.tools).toEqual([
      {
        name: "beta",
        description: "Second by name",
        input_schema: { type: "object", properties: {} },
      },
      {
        name: "alpha",
        description: "First by name",
        input_schema: { type: "object", properties: { q: { type: "string" } } },
      },
    ]);
    expect(calls).toEqual([
      { name: "alpha", arguments: { q: "a" } },
      { name: "beta", arguments: {} },
    ]);
    expect(requests[1]?.messages).toEqual([
      { role: "user", content: "Build a login screen." },
      { role: "assistant", content: toolUse.content },
      {
        role: "user",
        content: [
          {
            type: "tool_result",
            tool_use_id: "t1",
            content: "ok",
            is_error: false,
          },
          {
            type: "tool_result",
            tool_use_id: "t2",
            content: "bad",
            is_error: true,
          },
        ],
      },
    ]);
  });
});

describe("FR-061-2 request parameters", () => {
  it("FR-061-2 request parameters", async () => {
    const { outcome, requests } = run([message("end_turn", "no code")]);
    await outcome;
    expect(requests).toEqual([
      {
        model: "claude-test",
        max_tokens: 1000,
        thinking: { type: "adaptive" },
        output_config: { effort: "medium" },
        system: "SYS",
        tools: [],
        messages: [{ role: "user", content: "Build a login screen." }],
        cache_control: { type: "ephemeral" },
      },
    ]);
  });
});
