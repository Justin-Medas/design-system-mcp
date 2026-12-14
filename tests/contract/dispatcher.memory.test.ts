import { resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { z } from "zod";
import { loadData, type DataSet } from "../../src/data/load.js";
import { ToolError } from "../../src/errors.js";
import type { Logger } from "../../src/logger.js";
import type { ToolDefinition } from "../../src/registry.js";
import { TOOL_ANNOTATIONS } from "../../src/registry.js";
import { SERVER_VERSION } from "../../src/version.js";
import { callToolRaw, connectMemory, readErrorBody, type MemoryConnection } from "../helpers/memory-client.js";

const data: DataSet = loadData(resolve("tests/fixtures/data"));

const JSON_RPC_INVALID_PARAMS = -32602;

interface Captured {
  errors: string[];
}

function captureLogger(): { logger: Logger; captured: Captured } {
  const captured: Captured = { errors: [] };
  const logger: Logger = {
    error: (message) => captured.errors.push(message),
    warn: () => undefined,
    info: () => undefined,
    debug: () => undefined,
  };
  return { logger, captured };
}

const echo: ToolDefinition = {
  name: "echo",
  title: "Echo",
  description: "Echoes text.",
  input: z.object({ text: z.string().min(1) }),
  output: z.object({ echoed: z.string() }),
  handler: (input) => ({ echoed: input.text }),
};

const boom: ToolDefinition = {
  name: "boom",
  title: "Boom",
  description: "Always throws.",
  input: z.object({}),
  output: z.object({}),
  handler: () => {
    throw new Error("kaboom");
  },
};

const wrong: ToolDefinition = {
  name: "wrong",
  title: "Wrong",
  description: "Returns off-contract output.",
  input: z.object({}),
  output: z.object({ n: z.number() }),
  handler: () => JSON.parse('{"n":"x"}') as { n: number },
};

const notFound: ToolDefinition = {
  name: "missing",
  title: "Missing",
  description: "Throws a ToolError.",
  input: z.object({}),
  output: z.object({}),
  handler: () => {
    throw new ToolError("NOT_FOUND", "No such thing.", { field: "name" });
  },
};

const withDefault: ToolDefinition = {
  name: "withDefault",
  title: "With default",
  description: "Has a defaulted field.",
  input: z.object({ text: z.string().min(1), limit: z.number().default(5) }),
  output: z.object({ text: z.string(), limit: z.number() }),
  handler: (input) => ({ text: input.text, limit: input.limit }),
};

const readsData: ToolDefinition = {
  name: "readsData",
  title: "Reads data",
  description: "Returns the MUI version from ctx.data.",
  input: z.object({ text: z.string().min(1), limit: z.number().default(5) }),
  output: z.object({ mui: z.string() }),
  handler: (_input, ctx) => ({ mui: ctx.data.components.meta.muiVersion }),
};

let open: MemoryConnection | undefined;

async function connect(tools?: readonly ToolDefinition[], logger?: Logger): Promise<MemoryConnection> {
  const connection = await connectMemory({
    data,
    logger: logger ?? captureLogger().logger,
    ...(tools === undefined ? {} : { tools }),
  });
  open = connection;
  return connection;
}

afterEach(async () => {
  await open?.close();
  open = undefined;
});

describe("dispatcher over the in-memory transport", () => {
  it("AC-SRV-5 unknown tool is InvalidParams and the next call succeeds", async () => {
    const { client } = await connect([echo]);

    await expect(callToolRaw(client, "nope", {})).rejects.toMatchObject({
      code: JSON_RPC_INVALID_PARAMS,
      message: expect.stringContaining("Unknown tool: nope") as unknown,
    });

    const next = await callToolRaw(client, "echo", { text: "hi" });
    expect(next.isError).toBeUndefined();
    expect(next.structuredContent).toEqual({ echoed: "hi" });
  });

  it("AC-SRV-7 a throwing tool returns INTERNAL, logs the stack and the next call succeeds", async () => {
    const { logger, captured } = captureLogger();
    const { client } = await connect([boom, echo], logger);

    const failed = await callToolRaw(client, "boom", {});
    expect(failed.isError).toBe(true);
    expect(readErrorBody(failed)).toEqual({
      code: "INTERNAL",
      message: "Internal error in boom. The server is still running; try again or report this.",
    });
    expect(captured.errors).toHaveLength(1);
    expect(captured.errors[0]).toContain("tool boom threw: Error: kaboom");
    expect(captured.errors[0]).toContain("\n    at ");

    const next = await callToolRaw(client, "echo", { text: "again" });
    expect(next.structuredContent).toEqual({ echoed: "again" });
  });

  it("FR-016-1 tools/list inputSchema treats defaulted fields as optional", async () => {
    const { client } = await connect([withDefault]);

    const listed = await client.listTools();
    expect(listed.tools[0]?.inputSchema.required).toEqual(["text"]);
  });

  it("FR-016-3 handler receives parsed input and ctx.data", async () => {
    const { client } = await connect([readsData]);

    const result = await callToolRaw(client, "readsData", { text: "hi" });
    expect(result.isError).toBeUndefined();
    expect(result.structuredContent).toEqual({ mui: "9.6.0" });
  });

  it("FR-016-1 without tools the registry default lists only recommend_pattern", async () => {
    const { client } = await connect();

    const listed = await client.listTools();
    expect(listed.tools.map((tool) => tool.name)).toEqual(["list_components", "get_component", "get_tokens", "recommend_pattern", "validate_code"]);
  });

  it("FR-016-1 tools/list shape and order", async () => {
    const { client } = await connect([echo, boom]);

    const first = await client.listTools();
    const second = await client.listTools();
    expect(second).toEqual(first);
    expect(first.tools.map((tool) => tool.name)).toEqual(["echo", "boom"]);

    const [echoTool, boomTool] = first.tools;
    expect(echoTool).toEqual({
      name: "echo",
      title: "Echo",
      description: "Echoes text.",
      inputSchema: expect.objectContaining({
        type: "object",
        properties: { text: { type: "string", minLength: 1 } },
        required: ["text"],
      }) as unknown,
      outputSchema: expect.objectContaining({ type: "object" }) as unknown,
      annotations: TOOL_ANNOTATIONS,
    });
    expect(boomTool?.annotations).toEqual({
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    });
  });

  it("FR-016-2 ToolError and off-contract output", async () => {
    const { logger, captured } = captureLogger();
    const { client } = await connect([notFound, wrong], logger);

    const typed = await callToolRaw(client, "missing", {});
    expect(typed.isError).toBe(true);
    expect(readErrorBody(typed)).toEqual({
      code: "NOT_FOUND",
      message: "No such thing.",
      field: "name",
      suggestions: [],
    });
    expect(captured.errors).toHaveLength(0);

    const offContract = await callToolRaw(client, "wrong", {});
    expect(offContract.isError).toBe(true);
    expect(readErrorBody(offContract)).toEqual({
      code: "INTERNAL",
      message: "Internal error in wrong. The server is still running; try again or report this.",
    });
    expect(captured.errors).toHaveLength(1);
    expect(captured.errors[0]).toContain("tool wrong returned output that fails its schema");
    expect(captured.errors[0]).toContain('"code":"invalid_type"');
  });

  it("FR-016-3 invalid and non-object arguments", async () => {
    let calls = 0;
    const counting: ToolDefinition = {
      ...echo,
      handler: (input) => {
        calls += 1;
        return { echoed: input.text };
      },
    };
    const { client } = await connect([counting]);

    const missing = await callToolRaw(client, "echo", undefined);
    expect(readErrorBody(missing)).toEqual({
      code: "INVALID_INPUT",
      message: "'text' is required.",
      field: "text",
      rule: "required",
    });

    const empty = await callToolRaw(client, "echo", { text: "" });
    expect(readErrorBody(empty)).toEqual({
      code: "INVALID_INPUT",
      message: "'text' must be at least 1 characters.",
      field: "text",
      rule: "min_length",
    });

    for (const args of ["x", [1], 5]) {
      const result = await callToolRaw(client, "echo", args);
      expect(result.isError).toBe(true);
      expect(readErrorBody(result)).toEqual({
        code: "INVALID_INPUT",
        message: "'(root)' must be an object.",
        field: "(root)",
        rule: "type",
      });
    }
    expect(calls).toBe(0);
  });

  it("FR-016-4 initialize result", async () => {
    const { client } = await connect([echo]);

    expect(client.getServerVersion()).toEqual({ name: "design-system-mcp", version: SERVER_VERSION });
    expect(SERVER_VERSION).toBe("0.1.0");
    expect(client.getServerCapabilities()).toEqual({ tools: { listChanged: false } });
    expect(client.getInstructions()).toBe(
      "Design system tools for Material UI (MUI 9.6.0) React screens. " +
        "Use recommend_pattern first for a whole screen, get_component before using a component's props, " +
        "get_tokens for colors, spacing and typography, and validate_code on code before you finish.",
    );
  });
});
