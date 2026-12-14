import { resolve } from "node:path";
import type { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { afterEach, describe, expect, it } from "vitest";
import { loadData } from "../../src/data/load.js";
import { TOOLS } from "../../src/registry.js";
import { callToolRaw, connectMemory, readErrorBody, type MemoryConnection } from "../helpers/memory-client.js";

const data = loadData(resolve("tests/fixtures/data"));
const logger = { error: () => undefined, warn: () => undefined, info: () => undefined, debug: () => undefined };
const connections: MemoryConnection[] = [];
afterEach(async () => {
  for (const c of connections.splice(0)) await c.close();
});
async function connect(): Promise<Client> {
  const c = await connectMemory({ data, logger });
  connections.push(c);
  return c.client;
}

const pad = (n: number) => "a".repeat(n);

describe("validate_code", () => {
  it("FR-041-3 code is validated as sent", async () => {
    const client = await connect();
    const result = await callToolRaw(client, "validate_code", {
      code: "\n\nimport { Foo } from '@mui/material';",
    });
    expect(result.isError).toBeUndefined();
    expect(result.structuredContent).toEqual({
      valid: false,
      errorCount: 1,
      warningCount: 0,
      issues: [
        {
          rule: "unknown-component",
          severity: "error",
          line: 3,
          column: 10,
          message: "'Foo' is not exported by @mui/material.",
          fix: "Did you mean 'Box'?",
        },
      ],
      muiVersion: "9.6.0",
    });
    const blank = await callToolRaw(client, "validate_code", { code: `\n\n//${pad(20477)}` });
    expect(readErrorBody(blank).rule).toBe("max_bytes");
  });

  it("AC-VC-6 byte limit and whitespace-only code", async () => {
    const client = await connect();
    const ok = await callToolRaw(client, "validate_code", { code: `//${pad(20478)}` });
    expect(ok.isError).toBeUndefined();
    const big = await callToolRaw(client, "validate_code", { code: `//${pad(20479)}` });
    expect(big.isError).toBe(true);
    expect(readErrorBody(big)).toMatchObject({
      code: "INVALID_INPUT",
      field: "code",
      rule: "max_bytes",
      message: "'code' must be at most 20480 bytes (UTF-8); got 20481.",
    });
    const multi = await callToolRaw(client, "validate_code", { code: "é".repeat(10241) });
    expect(readErrorBody(multi).message).toContain("got 20482");
    const ws = await callToolRaw(client, "validate_code", { code: " \n\t " });
    expect(readErrorBody(ws)).toEqual({
      code: "INVALID_INPUT",
      field: "code",
      rule: "min_length",
      message: "'code' must be at least 1 characters.",
    });
  });

  it.each([
    ["missing code", {}, "code", "required", "'code' is required."],
    ["wrong type", { code: 5 }, "code", "type", "'code' must be a string."],
    ["whitespace-only code", { code: "  " }, "code", "min_length", "'code' must be at least 1 characters."],
    ["20481 bytes", { code: "a".repeat(20481) }, "code", "max_bytes", "'code' must be at most 20480 bytes (UTF-8); got 20481."],
    ["unknown field", { code: "<A />", extra: 1 }, "extra", "unknown_field", "Unknown field 'extra'. Allowed fields: code."],
    ["non-object arguments", "text", "(root)", "type", "'(root)' must be an object."],
  ])("AC-SRV-6 validate_code %s", async (_n, args, field, rule, message) => {
    const client = await connect();
    const result = await callToolRaw(client, "validate_code", args);
    expect(result.isError).toBe(true);
    expect(result.structuredContent).toBeUndefined();
    expect(readErrorBody(result)).toEqual({ code: "INVALID_INPUT", field, rule, message });
    const next = await callToolRaw(client, "validate_code", { code: "<Button />" });
    expect(next.isError).toBeUndefined();
    expect(next.structuredContent).toMatchObject({ valid: true });
  });

  it("AC-SRV-8 validate_code success and error results", async () => {
    const client = await connect();
    const ok = await callToolRaw(client, "validate_code", { code: "<Button />" });
    expect(ok.structuredContent).toEqual({
      valid: true, errorCount: 0, warningCount: 0, issues: [], muiVersion: "9.6.0",
    });
    expect(JSON.parse((ok.content[0] as { text: string }).text)).toEqual(ok.structuredContent);
    const bad = await callToolRaw(client, "validate_code", { code: "" });
    expect(bad.isError).toBe(true);
    expect(bad.structuredContent).toBeUndefined();
  });

  it("AC-SRV-9 validate_code repeated calls are byte-identical", async () => {
    const client = await connect();
    const args = { code: "import { Buton } from '@mui/material';" };
    const a = await callToolRaw(client, "validate_code", args);
    const b = await callToolRaw(client, "validate_code", args);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
  });

  it("FR-041-2 validate_code name, title and description", async () => {
    const client = await connect();
    const { tools } = await client.listTools();
    const tool = tools[4];
    expect(TOOLS[4]?.name).toBe("validate_code");
    expect(tool?.name).toBe("validate_code");
    expect(tool?.title).toBe("Validate MUI code");
    expect(tool?.description).toBe(
      "Check a React TSX snippet that uses Material UI. Reports unknown components and props, prop values outside the allowed set, hard-coded colors and pixel spacing that should be theme tokens, and missing accessible names, each with line, column and a suggested fix. valid is false when any issue has severity error. Run it on your code before you finish.",
    );
    const props = tool?.inputSchema.properties as Record<string, { description?: string }>;
    expect(props.code?.description).toBe("TSX source: a whole file or a JSX fragment with one root element.");
  });
});
