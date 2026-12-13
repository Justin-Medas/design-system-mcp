import { resolve } from "node:path";
import type { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { afterEach, describe, expect, it } from "vitest";
import { loadData, type DataSet } from "../../src/data/load.js";
import {
  callToolRaw,
  connectMemory,
  readErrorBody,
  type MemoryConnection,
} from "../helpers/memory-client.js";

const data: DataSet = loadData(resolve("tests/fixtures/data"));
const logger = {
  error: () => undefined,
  warn: () => undefined,
  info: () => undefined,
  debug: () => undefined,
};

const GROUP_ORDER = ["palette", "spacing", "typography", "breakpoints", "shape", "shadows"];

const connections: MemoryConnection[] = [];
afterEach(async () => {
  for (const connection of connections.splice(0)) {
    await connection.close();
  }
});

async function connect(): Promise<Client> {
  const connection = await connectMemory({ data, logger });
  connections.push(connection);
  return connection.client;
}

async function getTokens(client: Client, args: unknown): Promise<Record<string, unknown>> {
  const result = await callToolRaw(client, "get_tokens", args);
  expect(result.isError).toBeUndefined();
  return result.structuredContent as Record<string, unknown>;
}

describe("get_tokens against the fixtures", () => {
  it("AC-GT-1 group and mode select tokens in snapshot order", async () => {
    const client = await connect();
    const output = await getTokens(client, { group: "palette", mode: "dark" });
    expect(output.group).toBe("palette");
    expect(output.mode).toBe("dark");
    const tokens = output.tokens as { group: string; path: string; value: unknown; usage: string }[];
    expect(tokens).toEqual(
      data.tokens.modes.dark.palette.map((token) => ({ group: "palette", ...token })),
    );
    expect(tokens).toHaveLength(16);
    expect(tokens[0]).toEqual({
      group: "palette",
      path: "palette.primary.main",
      value: "#90caf9",
      usage: "Primary actions, links and focused inputs.",
    });
  });

  it("AC-GT-2 mode defaults to light", async () => {
    const client = await connect();
    const output = await getTokens(client, { group: "shape" });
    expect(output).toEqual({
      group: "shape",
      mode: "light",
      muiVersion: "9.6.0",
      tokens: [
        {
          group: "shape",
          path: "shape.borderRadius",
          value: data.tokens.modes.light.shape[0]?.value,
          usage: data.tokens.modes.light.shape[0]?.usage,
        },
      ],
    });
    const explicit = await getTokens(client, { group: "shape", mode: "light" });
    expect(explicit).toEqual(output);
  });

  it("AC-GT-3 no group returns all groups in TokenGroup order", async () => {
    const client = await connect();
    const output = await getTokens(client, {});
    expect(output.group).toBe("all");
    expect(output.mode).toBe("light");
    const tokens = output.tokens as { group: string }[];
    expect(tokens).toHaveLength(33);
    const groupsSeen = tokens
      .map((token) => token.group)
      .filter((group, i, all) => i === 0 || all[i - 1] !== group);
    expect(groupsSeen).toEqual(GROUP_ORDER);
    expect(tokens.map((token) => token.group)).toEqual(
      GROUP_ORDER.flatMap((group) =>
        Array.from(data.tokens.modes.light[group as keyof typeof data.tokens.modes.light], () => group),
      ),
    );
  });

  it("AC-GT-4 only palette differs between modes", async () => {
    const client = await connect();
    const light = await getTokens(client, { group: "palette", mode: "light" });
    const dark = await getTokens(client, { group: "palette", mode: "dark" });
    const lightBg = (light.tokens as { path: string; value: unknown }[]).find(
      (t) => t.path === "palette.background.default",
    );
    const darkBg = (dark.tokens as { path: string; value: unknown }[]).find(
      (t) => t.path === "palette.background.default",
    );
    expect(lightBg?.value).toBe("#fff");
    expect(darkBg?.value).toBe("#121212");
    for (const group of GROUP_ORDER.slice(1)) {
      const lightTokens = await getTokens(client, { group, mode: "light" });
      const darkTokens = await getTokens(client, { group, mode: "dark" });
      expect(darkTokens.tokens).toEqual(lightTokens.tokens);
    }
  });

  for (const testCase of [
    {
      name: "unknown group",
      args: { group: "colors" },
      error: {
        code: "INVALID_INPUT",
        message: "'group' must be one of: palette, spacing, typography, breakpoints, shape, shadows.",
        field: "group",
        rule: "enum",
      },
    },
    {
      name: "wrong type group",
      args: { group: 5 },
      error: {
        code: "INVALID_INPUT",
        message: "'group' must be one of: palette, spacing, typography, breakpoints, shape, shadows.",
        field: "group",
        rule: "enum",
      },
    },
    {
      name: "unknown mode",
      args: { mode: "sepia" },
      error: {
        code: "INVALID_INPUT",
        message: "'mode' must be one of: light, dark.",
        field: "mode",
        rule: "enum",
      },
    },
    {
      name: "wrong type mode",
      args: { mode: true },
      error: {
        code: "INVALID_INPUT",
        message: "'mode' must be one of: light, dark.",
        field: "mode",
        rule: "enum",
      },
    },
    {
      name: "unknown field",
      args: { group: "palette", colour: "red" },
      error: {
        code: "INVALID_INPUT",
        message: "Unknown field 'colour'. Allowed fields: group, mode.",
        field: "colour",
        rule: "unknown_field",
      },
    },
    {
      name: "non-object arguments",
      args: "palette",
      error: { code: "INVALID_INPUT", message: "'(root)' must be an object.", field: "(root)", rule: "type" },
    },
  ]) {
    it(`AC-SRV-6 get_tokens ${testCase.name}`, async () => {
      const client = await connect();
      const result = await callToolRaw(client, "get_tokens", testCase.args);
      expect(result.isError).toBe(true);
      expect(result.structuredContent).toBeUndefined();
      expect(readErrorBody(result)).toEqual(testCase.error);
    });
  }

  it("AC-SRV-6 get_tokens the next valid call succeeds", async () => {
    const client = await connect();
    const bad = await callToolRaw(client, "get_tokens", { group: "colors" });
    expect(bad.isError).toBe(true);
    expect(await getTokens(client, { group: "shape" })).toEqual({
      group: "shape",
      mode: "light",
      muiVersion: "9.6.0",
      tokens: [
        {
          group: "shape",
          path: "shape.borderRadius",
          value: data.tokens.modes.light.shape[0]?.value,
          usage: data.tokens.modes.light.shape[0]?.usage,
        },
      ],
    });
  });

  it("AC-SRV-8 get_tokens success and error results", async () => {
    const client = await connect();
    const ok = await callToolRaw(client, "get_tokens", { group: "spacing" });
    expect(ok.isError).toBeUndefined();
    const first = ok.content[0];
    expect(first?.type === "text" ? JSON.parse(first.text) : undefined).toEqual(ok.structuredContent);
    const bad = await callToolRaw(client, "get_tokens", { group: "colors" });
    expect(bad.structuredContent).toBeUndefined();
    expect(bad.isError).toBe(true);
  });

  it("AC-SRV-9 get_tokens repeated calls are byte-identical", async () => {
    const client = await connect();
    const first = await callToolRaw(client, "get_tokens", { mode: "dark" });
    const second = await callToolRaw(client, "get_tokens", { mode: "dark" });
    expect(JSON.stringify(second)).toBe(JSON.stringify(first));
  });

  it("FR-032-1 get_tokens name, title and descriptions", async () => {
    const client = await connect();
    const listed = await client.listTools();
    const tool = listed.tools.find((t) => t.name === "get_tokens");
    expect(tool?.title).toBe("Get theme tokens");
    expect(tool?.description).toBe(
      "Get tokens from the default Material UI theme for light or dark mode: palette colors, spacing steps, typography, breakpoints, shape and shadows, each with what it is for. In sx, use token paths instead of literals, for example color: 'primary.main' or p: 2.",
    );
    const schema = tool?.inputSchema as {
      properties: Record<string, { description?: string }>;
      required?: string[];
    };
    expect(schema.required).toBeUndefined();
    expect(schema.properties.group?.description).toBe("One token group. Omit for all groups.");
    expect(schema.properties.mode?.description).toBe("Theme mode.");
  });
});
