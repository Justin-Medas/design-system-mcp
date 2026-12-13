import { z } from "zod";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { Protocol } from "@modelcontextprotocol/sdk/shared/protocol.js";
import { ErrorCode, ListToolsRequestSchema, McpError } from "@modelcontextprotocol/sdk/types.js";
import type { DataSet } from "./data/load.js";
import { errorResult, internalError, invalidInputFromZod, successResult, ToolError } from "./errors.js";
import type { Logger } from "./logger.js";
import { TOOL_ANNOTATIONS, TOOLS, type ToolDefinition } from "./registry.js";
import { SERVER_NAME, SERVER_VERSION } from "./version.js";

export interface CreateServerOptions {
  data: DataSet;
  logger: Logger;
  tools?: readonly ToolDefinition[];
}

// specs/04 §5.3: the request schema for tools/call, with arguments left as unknown.
const CallRequestSchema = z.object({
  method: z.literal("tools/call"),
  params: z
    .object({ name: z.string(), arguments: z.unknown().optional() })
    .passthrough(),
});

export function createServer({ data, logger, tools = TOOLS }: CreateServerOptions): Server {
  const byName = new Map<string, ToolDefinition>();
  for (const tool of tools) {
    byName.set(tool.name, tool);
  }

  const instructions =
    `Design system tools for Material UI (MUI ${data.components.meta.muiVersion}) React screens. ` +
    "Use recommend_pattern first for a whole screen, get_component before using a component's props, " +
    "get_tokens for colors, spacing and typography, and validate_code on code before you finish.";

  const server = new Server(
    { name: SERVER_NAME, version: SERVER_VERSION },
    { capabilities: { tools: { listChanged: false } }, instructions },
  );

  // specs/04 §5.2: computed once, returned as is.
  const listed = {
    tools: tools.map((tool) => ({
      name: tool.name,
      title: tool.title,
      description: tool.description,
      inputSchema: z.toJSONSchema(tool.input, { io: "input" }),
      outputSchema: z.toJSONSchema(tool.output),
      annotations: TOOL_ANNOTATIONS,
    })),
  };
  server.setRequestHandler(ListToolsRequestSchema, () => listed);

  // specs/04 §5.3 steps 1 to 5. Registered through the base class (ADR-25) so that the
  // SDK's tools/call wrapper does not reject non-object arguments before this runs.
  const dispatch = (request: z.output<typeof CallRequestSchema>) => {
    const { name, arguments: rawArgs } = request.params;
    const tool = byName.get(name);
    if (tool === undefined) {
      throw new McpError(ErrorCode.InvalidParams, `Unknown tool: ${name}`);
    }
    const args = rawArgs ?? {};

    const parsed = tool.input.safeParse(args);
    if (!parsed.success) {
      return errorResult(invalidInputFromZod(parsed.error, args, tool.input));
    }

    let result: unknown;
    try {
      result = tool.handler(parsed.data, { data });
    } catch (error) {
      if (error instanceof ToolError) {
        return errorResult(error);
      }
      const stack = error instanceof Error ? (error.stack ?? error.message) : String(error);
      logger.error(`tool ${name} threw: ${stack}`);
      return errorResult(internalError(name));
    }

    const checked = tool.output.safeParse(result);
    if (!checked.success) {
      logger.error(`tool ${name} returned output that fails its schema: ${JSON.stringify(checked.error.issues)}`);
      return errorResult(internalError(name));
    }
    return successResult(checked.data);
  };
  Protocol.prototype.setRequestHandler.call(server, CallRequestSchema, dispatch);

  return server;
}
