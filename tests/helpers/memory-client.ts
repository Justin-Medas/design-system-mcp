import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { CallToolResultSchema, type CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { createServer, type CreateServerOptions } from "../../src/server.js";

export interface MemoryConnection {
  client: Client;
  close: () => Promise<void>;
}

// Connects an SDK Client to createServer over an in-memory transport pair.
export async function connectMemory(options: CreateServerOptions): Promise<MemoryConnection> {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const server = createServer(options);
  await server.connect(serverTransport);
  const client = new Client({ name: "memory-test-client", version: "0.0.0" });
  await client.connect(clientTransport);
  return {
    client,
    close: async () => {
      await client.close();
      await server.close();
    },
  };
}

// Sends tools/call with the arguments exactly as given (not only objects).
export function callToolRaw(client: Client, name: string, args: unknown): Promise<CallToolResult> {
  return client.request(
    { method: "tools/call", params: { name, arguments: args } },
    CallToolResultSchema,
  );
}

// Reads the `error` object from an error result's text (specs/01 §3.2).
export function readErrorBody(result: CallToolResult): Record<string, unknown> {
  const first = result.content[0];
  if (first === undefined || first.type !== "text") {
    throw new Error("expected a text content block");
  }
  const parsed = JSON.parse(first.text) as { error: Record<string, unknown> };
  return parsed.error;
}
