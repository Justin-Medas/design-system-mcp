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

const ALL_NAMES = [
  "Box",
  "Button",
  "Card",
  "Checkbox",
  "FormControlLabel",
  "IconButton",
  "InputLabel",
  "MenuItem",
  "Select",
  "Stack",
  "TextField",
  "Tooltip",
  "Typography",
];

async function list(
  client: Client,
  args: unknown,
): Promise<{ total: number; components: { name: string }[] }> {
  const result = await callToolRaw(client, "list_components", args);
  expect(result.isError).toBeUndefined();
  return result.structuredContent as {
    total: number;
    components: { name: string }[];
  };
}

function namesOf(output: { components: { name: string }[] }): string[] {
  return output.components.map((component) => component.name);
}

async function errorFor(
  client: Client,
  args: unknown,
): Promise<Record<string, unknown>> {
  const result = await callToolRaw(client, "list_components", args);
  expect(result.isError).toBe(true);
  return readErrorBody(result);
}

describe("list_components against the fixtures", () => {
  it("AC-LC-1 no arguments lists every component sorted by name", async () => {
    const client = await connect();
    const output = await list(client, {});
    expect(namesOf(output)).toEqual(ALL_NAMES);
    expect(output.total).toBe(ALL_NAMES.length);
  });

  it("AC-LC-2 category filter", async () => {
    const client = await connect();
    expect(namesOf(await list(client, { category: "layout" }))).toEqual([
      "Box",
      "Stack",
    ]);
    expect(namesOf(await list(client, { category: "navigation" }))).toEqual([
      "MenuItem",
    ]);
    expect(namesOf(await list(client, { category: "inputs" }))).toEqual([
      "Button",
      "Checkbox",
      "FormControlLabel",
      "IconButton",
      "InputLabel",
      "Select",
      "TextField",
    ]);
  });

  it("AC-LC-3 query filter examples", async () => {
    const client = await connect();
    expect(namesOf(await list(client, { query: "button" }))).toEqual([
      "Button",
      "IconButton",
    ]);
    expect(namesOf(await list(client, { query: "icon button" }))).toEqual([
      "IconButton",
    ]);
    expect(namesOf(await list(client, { query: "  Button  " }))).toEqual([
      "Button",
      "IconButton",
    ]);
  });

  it("AC-LC-4 category and query intersect", async () => {
    const client = await connect();
    expect(
      namesOf(await list(client, { category: "inputs", query: "button" })),
    ).toEqual(["Button", "IconButton"]);
    expect(
      namesOf(await list(client, { category: "layout", query: "button" })),
    ).toEqual([]);
  });

  it("AC-LC-5 no match is an empty success", async () => {
    const client = await connect();
    const result = await callToolRaw(client, "list_components", {
      query: "zzzzqq",
    });
    expect(result.isError).toBeUndefined();
    expect(result.structuredContent).toEqual({ total: 0, components: [] });
  });

  it("AC-LC-6 unknown category is an enum error listing the six categories", async () => {
    const client = await connect();
    expect(await errorFor(client, { category: "forms" })).toEqual({
      code: "INVALID_INPUT",
      message:
        "'category' must be one of: inputs, navigation, data-display, feedback, layout, surfaces.",
      field: "category",
      rule: "enum",
    });
  });

  it("AC-SRV-6 list_components category with a number is a type error", async () => {
    const client = await connect();
    expect(await errorFor(client, { category: 5 })).toEqual({
      code: "INVALID_INPUT",
      message:
        "'category' must be one of: inputs, navigation, data-display, feedback, layout, surfaces.",
      field: "category",
      rule: "enum",
    });
  });

  it("AC-SRV-6 list_components query with a number is a type error", async () => {
    const client = await connect();
    expect(await errorFor(client, { query: 5 })).toEqual({
      code: "INVALID_INPUT",
      message: "'query' must be a string.",
      field: "query",
      rule: "type",
    });
  });

  it("AC-SRV-6 list_components empty query is a length error", async () => {
    const client = await connect();
    expect(await errorFor(client, { query: "" })).toEqual({
      code: "INVALID_INPUT",
      message: "'query' must be at least 1 characters.",
      field: "query",
      rule: "min_length",
    });
  });

  it("AC-SRV-6 list_components whitespace-only query is a length error", async () => {
    const client = await connect();
    expect(await errorFor(client, { query: "   " })).toEqual({
      code: "INVALID_INPUT",
      message: "'query' must be at least 1 characters.",
      field: "query",
      rule: "min_length",
    });
  });

  it("AC-SRV-6 list_components query of 101 characters is a length error", async () => {
    const client = await connect();
    expect(await errorFor(client, { query: "a".repeat(101) })).toEqual({
      code: "INVALID_INPUT",
      message: "'query' must be at most 100 characters.",
      field: "query",
      rule: "max_length",
    });
  });

  it("AC-SRV-6 list_components unknown category is an enum error", async () => {
    const client = await connect();
    expect(await errorFor(client, { category: "forms" })).toEqual({
      code: "INVALID_INPUT",
      message:
        "'category' must be one of: inputs, navigation, data-display, feedback, layout, surfaces.",
      field: "category",
      rule: "enum",
    });
  });

  it("AC-SRV-6 list_components unknown field is rejected", async () => {
    const client = await connect();
    expect(await errorFor(client, { colour: "red" })).toEqual({
      code: "INVALID_INPUT",
      message: "Unknown field 'colour'. Allowed fields: category, query.",
      field: "colour",
      rule: "unknown_field",
    });
  });

  it("AC-SRV-6 list_components non-object arguments are rejected", async () => {
    const client = await connect();
    const error = await errorFor(client, "inputs");
    expect(error).toEqual({
      code: "INVALID_INPUT",
      message: "'(root)' must be an object.",
      field: "(root)",
      rule: "type",
    });
  });

  it("AC-SRV-6 list_components the next valid call succeeds", async () => {
    const client = await connect();
    await errorFor(client, { category: "forms" });
    expect(namesOf(await list(client, { category: "layout" }))).toEqual([
      "Box",
      "Stack",
    ]);
  });

  it("AC-SRV-8 list_components success and error results", async () => {
    const client = await connect();
    const ok = await callToolRaw(client, "list_components", {
      category: "layout",
    });
    const first = ok.content[0];
    expect(first?.type).toBe("text");
    expect(ok.structuredContent).toEqual(
      JSON.parse((first as { text: string }).text),
    );
    const layout = data.components.components.filter(
      (component) => component.category === "layout",
    );
    expect(ok.structuredContent).toEqual({
      total: 2,
      components: layout.map((component) => ({
        name: component.name,
        category: "layout",
        summary: component.summary,
      })),
    });

    expect(layout.map((component) => component.name)).toEqual(["Box", "Stack"]);

    const bad = await callToolRaw(client, "list_components", { query: "" });
    expect(bad.isError).toBe(true);
    expect(bad.structuredContent).toBeUndefined();
  });

  it("AC-SRV-9 list_components repeated calls are byte-identical", async () => {
    const client = await connect();
    const first = await callToolRaw(client, "list_components", {
      query: "button",
    });
    const second = await callToolRaw(client, "list_components", {
      query: "button",
    });
    expect(JSON.stringify(second)).toBe(JSON.stringify(first));
  });

  it("FR-030-1 list_components name, title and descriptions", async () => {
    const client = await connect();
    const { tools } = await client.listTools();
    const tool = tools.find(
      (candidate) => candidate.name === "list_components",
    );
    expect(tool?.title).toBe("List components");
    expect(tool?.description).toBe(
      "List the Material UI components this design system documents, each with its category and a one-line summary. Filter by category (inputs, navigation, data-display, feedback, layout, surfaces), by a text query, or both. Call get_component for props and examples.",
    );
    const properties = tool?.inputSchema.properties as Record<
      string,
      { description?: string }
    >;
    expect(properties.category?.description).toBe(
      "Only components in this category.",
    );
    expect(properties.query?.description).toBe(
      "Words to match against component names, summaries and keywords, for example 'date' or 'button'.",
    );
    expect(tools[0]?.name).toBe("list_components");
  });
});
