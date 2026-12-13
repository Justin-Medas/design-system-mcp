import { resolve } from "node:path";
import type { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { afterEach, describe, expect, it } from "vitest";
import { z } from "zod";
import { buildIndexes } from "../../src/data/indexes.js";
import { loadData, type DataSet } from "../../src/data/load.js";
import { TOOLS } from "../../src/registry.js";
import { callToolRaw, connectMemory, readErrorBody, type MemoryConnection } from "../helpers/memory-client.js";

const data: DataSet = loadData(resolve("tests/fixtures/data"));
const noPatterns: DataSet = {
  ...data,
  patterns: [],
  indexes: buildIndexes({ components: data.components }, []),
};

const logger = { error: () => undefined, warn: () => undefined, info: () => undefined, debug: () => undefined };

const connections: MemoryConnection[] = [];
afterEach(async () => {
  for (const connection of connections.splice(0)) {
    await connection.close();
  }
});

async function connect(dataSet: DataSet = data): Promise<Client> {
  const connection = await connectMemory({ data: dataSet, logger });
  connections.push(connection);
  return connection.client;
}

interface Ranked {
  id: string;
  score: number;
  matchReason: string;
}

async function recommend(client: Client, args: unknown): Promise<Record<string, unknown>> {
  const result = await callToolRaw(client, "recommend_pattern", args);
  expect(result.isError).toBeUndefined();
  return result.structuredContent as Record<string, unknown>;
}

async function rankedFor(client: Client, args: unknown): Promise<Ranked[]> {
  const output = await recommend(client, args);
  return (output.patterns as Array<Record<string, unknown>>).map((p) => ({
    id: p.id as string,
    score: p.score as number,
    matchReason: p.matchReason as string,
  }));
}

describe("recommend_pattern against the fixtures", () => {
  it("AC-RP-1 every fixture trigger ranks its pattern first", async () => {
    const client = await connect();
    for (const pattern of data.patterns) {
      for (const trigger of pattern.triggers) {
        const ranked = await rankedFor(client, { need: trigger });
        expect(ranked[0]?.id, `trigger "${trigger}"`).toBe(pattern.id);
      }
    }
  });

  const rows: Array<{ need: string; limit: number; expected: Ranked[] }> = [
    {
      need: "sign in screen",
      limit: 3,
      expected: [{ id: "fixture-sign-in", score: 13, matchReason: 'Matched trigger "sign in"; matching terms: sign.' }],
    },
    {
      need: "place a stock trade",
      limit: 3,
      expected: [{ id: "fixture-order-form", score: 5, matchReason: "Matching terms: place, trade." }],
    },
    {
      need: "list of recent records",
      limit: 3,
      expected: [{ id: "fixture-data-table", score: 6, matchReason: "Matching terms: list, record." }],
    },
    {
      need: "email and password form",
      limit: 3,
      expected: [
        { id: "fixture-sign-in", score: 7, matchReason: "Matching terms: email, form, password." },
        { id: "fixture-order-form", score: 3, matchReason: "Matching terms: form." },
      ],
    },
    {
      need: "email and password form",
      limit: 1,
      expected: [{ id: "fixture-sign-in", score: 7, matchReason: "Matching terms: email, form, password." }],
    },
    {
      need: "card with a table of records",
      limit: 3,
      expected: [
        {
          id: "fixture-data-table",
          score: 17,
          matchReason: 'Matched trigger "table of records"; matching terms: card, record, table.',
        },
        { id: "fixture-sign-in", score: 1, matchReason: "Matching terms: card." },
      ],
    },
    {
      need: "card",
      limit: 3,
      expected: [
        { id: "fixture-data-table", score: 1, matchReason: "Matching terms: card." },
        { id: "fixture-sign-in", score: 1, matchReason: "Matching terms: card." },
      ],
    },
  ];

  for (const row of rows) {
    it(`AC-RP-2 ${row.need} limit ${row.limit}`, async () => {
      const client = await connect();
      const ranked = await rankedFor(client, { need: row.need, limit: row.limit });
      expect(ranked).toEqual(row.expected);
    });
  }

  it("AC-RP-2 weather forecast gives NO_MATCH with every fixture id", async () => {
    const client = await connect();
    const result = await callToolRaw(client, "recommend_pattern", { need: "weather forecast" });
    expect(result.isError).toBe(true);
    expect(readErrorBody(result)).toEqual({
      code: "NO_MATCH",
      message:
        "No pattern matches 'weather forecast'. Available patterns: fixture-data-table, fixture-order-form, fixture-sign-in.",
      suggestions: ["fixture-data-table", "fixture-order-form", "fixture-sign-in"],
    });
  });
});

describe("recommend_pattern limit and results", () => {
  it("AC-RP-3 limit default, range and fewer results", async () => {
    const client = await connect();
    const defaulted = await rankedFor(client, { need: "card form" });
    expect(defaulted.map((r) => r.id)).toEqual(["fixture-sign-in", "fixture-order-form", "fixture-data-table"]);
    const explicit = await rankedFor(client, { need: "card form", limit: 2 });
    expect(explicit.length).toBe(2);
    expect(explicit.map((r) => r.id)).toEqual(defaulted.slice(0, 2).map((r) => r.id));
    const fiveAllowed = await rankedFor(client, { need: "email and password form", limit: 5 });
    expect(fiveAllowed.map((r) => r.id)).toEqual(["fixture-sign-in", "fixture-order-form"]);
    const one = await rankedFor(client, { need: "email and password form", limit: 1 });
    expect(one.map((r) => r.id)).toEqual(["fixture-sign-in"]);
    const three = await rankedFor(client, { need: "sign in", limit: 3 });
    expect(three.length).toBe(1);
  });

  it("AC-RP-3 limit rejects 0, 6 and 2.5", async () => {
    const client = await connect();
    const zero = await callToolRaw(client, "recommend_pattern", { need: "sign in", limit: 0 });
    expect(zero.isError).toBe(true);
    expect(readErrorBody(zero)).toMatchObject({ code: "INVALID_INPUT", field: "limit", rule: "min" });
    const six = await callToolRaw(client, "recommend_pattern", { need: "sign in", limit: 6 });
    expect(six.isError).toBe(true);
    expect(readErrorBody(six)).toMatchObject({ code: "INVALID_INPUT", field: "limit", rule: "max" });
    const fraction = await callToolRaw(client, "recommend_pattern", { need: "sign in", limit: 2.5 });
    expect(fraction.isError).toBe(true);
    expect(readErrorBody(fraction)).toMatchObject({ code: "INVALID_INPUT", field: "limit", rule: "integer" });
  });

  it("AC-RP-4 NO_MATCH suggestions and the empty-patterns message", async () => {
    const client = await connect();
    const none = await connect(noPatterns);
    const empty = await callToolRaw(none, "recommend_pattern", { need: "sign in" });
    expect(empty.isError).toBe(true);
    expect(readErrorBody(empty)).toEqual({
      code: "NO_MATCH",
      message: "No patterns are available.",
      suggestions: [],
    });
    const miss = await callToolRaw(client, "recommend_pattern", { need: "weather" });
    expect(readErrorBody(miss).suggestions).toEqual([
      "fixture-data-table",
      "fixture-order-form",
      "fixture-sign-in",
    ]);
  });

  it("AC-RP-4 suggestions are sorted even when patterns load out of order", async () => {
    const reversed: DataSet = {
      ...data,
      patterns: [...data.patterns].reverse(),
      indexes: buildIndexes({ components: data.components }, [...data.patterns].reverse()),
    };
    const client = await connect(reversed);
    const miss = await callToolRaw(client, "recommend_pattern", { need: "weather forecast" });
    expect(readErrorBody(miss)).toEqual({
      code: "NO_MATCH",
      message:
        "No pattern matches 'weather forecast'. Available patterns: fixture-data-table, fixture-order-form, fixture-sign-in.",
      suggestions: ["fixture-data-table", "fixture-order-form", "fixture-sign-in"],
    });
  });

  it("AC-RP-2 returned pattern carries the fixture fields unchanged", async () => {
    const client = await connect();
    const output = await recommend(client, { need: "sign in", limit: 1 });
    const fixture = data.patterns.find((p) => p.id === "fixture-sign-in");
    expect(fixture).toBeDefined();
    expect(output.patterns).toEqual([
      {
        id: "fixture-sign-in",
        name: fixture?.name,
        summary: fixture?.summary,
        status: "draft",
        score: 13,
        matchReason: 'Matched trigger "sign in"; matching terms: sign.',
        components: fixture?.components,
        layoutNotes: fixture?.layoutNotes,
        a11yNotes: fixture?.a11yNotes,
        exampleCode: fixture?.exampleCode,
      },
    ]);
  });

  it("AC-RP-6 draft status is returned", async () => {
    const client = await connect();
    const output = await recommend(client, { need: "sign in" });
    const patterns = output.patterns as Array<Record<string, unknown>>;
    expect(patterns[0]?.status).toBe("draft");
  });
});

describe("recommend_pattern input errors", () => {
  const cases: Array<{ name: string; args: unknown; error: Record<string, unknown> }> = [
    {
      name: "missing need",
      args: {},
      error: { code: "INVALID_INPUT", message: "'need' is required.", field: "need", rule: "required" },
    },
    {
      name: "wrong type",
      args: { need: 5 },
      error: { code: "INVALID_INPUT", message: "'need' must be a string.", field: "need", rule: "type" },
    },
    {
      name: "need of 2 characters",
      args: { need: "ab" },
      error: {
        code: "INVALID_INPUT",
        message: "'need' must be at least 3 characters.",
        field: "need",
        rule: "min_length",
      },
    },
    {
      name: "need of 501 characters",
      args: { need: "a".repeat(501) },
      error: {
        code: "INVALID_INPUT",
        message: "'need' must be at most 500 characters.",
        field: "need",
        rule: "max_length",
      },
    },
    {
      name: "whitespace-only need",
      args: { need: "     " },
      error: {
        code: "INVALID_INPUT",
        message: "'need' must be at least 3 characters.",
        field: "need",
        rule: "min_length",
      },
    },
    {
      name: "limit 0",
      args: { need: "sign in", limit: 0 },
      error: { code: "INVALID_INPUT", message: "'limit' must be at least 1.", field: "limit", rule: "min" },
    },
    {
      name: "limit 6",
      args: { need: "sign in", limit: 6 },
      error: { code: "INVALID_INPUT", message: "'limit' must be at most 5.", field: "limit", rule: "max" },
    },
    {
      name: "limit 2.5",
      args: { need: "sign in", limit: 2.5 },
      error: { code: "INVALID_INPUT", message: "'limit' must be an integer.", field: "limit", rule: "integer" },
    },
    {
      name: "limit as a string",
      args: { need: "sign in", limit: "3" },
      error: { code: "INVALID_INPUT", message: "'limit' must be a number.", field: "limit", rule: "type" },
    },
    {
      name: "unknown field",
      args: { need: "sign in", colour: "red" },
      error: {
        code: "INVALID_INPUT",
        message: "Unknown field 'colour'. Allowed fields: need, limit.",
        field: "colour",
        rule: "unknown_field",
      },
    },
    {
      name: "non-object arguments",
      args: "sign in",
      error: { code: "INVALID_INPUT", message: "'(root)' must be an object.", field: "(root)", rule: "type" },
    },
  ];

  for (const testCase of cases) {
    it(`AC-SRV-6 recommend_pattern ${testCase.name}`, async () => {
      const client = await connect();
      const result = await callToolRaw(client, "recommend_pattern", testCase.args);
      expect(result.isError).toBe(true);
      expect(result.structuredContent).toBeUndefined();
      expect(readErrorBody(result)).toEqual(testCase.error);
      const next = await recommend(client, { need: "sign in" });
      expect((next.patterns as Array<Record<string, unknown>>)[0]?.id).toBe("fixture-sign-in");
    });
  }
});

describe("recommend_pattern server contract", () => {
  it("AC-SRV-8 recommend_pattern success and error results", async () => {
    const client = await connect();
    const ok = await callToolRaw(client, "recommend_pattern", { need: "sign in" });
    expect(ok.isError).toBeUndefined();
    const first = ok.content[0];
    expect(first?.type === "text" ? JSON.parse(first.text) : undefined).toEqual(ok.structuredContent);
    const bad = await callToolRaw(client, "recommend_pattern", {});
    expect(bad.structuredContent).toBeUndefined();
    expect(bad.isError).toBe(true);
  });

  it("AC-SRV-9 recommend_pattern repeated calls are byte-identical", async () => {
    const client = await connect();
    const first = await callToolRaw(client, "recommend_pattern", { need: "card with a table of records" });
    const second = await callToolRaw(client, "recommend_pattern", { need: "card with a table of records" });
    expect(JSON.stringify(second)).toBe(JSON.stringify(first));
  });

  it("FR-034-1 recommend_pattern name, title and descriptions", () => {
    const tool = TOOLS.find((t) => t.name === "recommend_pattern");
    expect(tool?.title).toBe("Recommend screen pattern");
    expect(tool?.description).toBe(
      "Recommend screen patterns for a described need, such as 'trade entry form' or 'sign in screen'. Returns ranked patterns with the components to use, layout and accessibility notes, and example code to adapt. Patterns cover financial screens: login, account overview, trade entry, transaction history and dashboard.",
    );
    const schema = z2json(tool?.input);
    const props = schema.properties as Record<string, { description?: string }>;
    expect(props.need?.description).toBe("What the screen or section should do, in plain words.");
    expect(props.limit?.description).toBe("Maximum number of patterns to return.");
  });

  it("FR-034-2 need is trimmed", async () => {
    const client = await connect();
    const output = await recommend(client, { need: "  sign in  " });
    expect(output.need).toBe("sign in");
  });
});

function z2json(schema: z.ZodType | undefined): Record<string, unknown> {
  if (schema === undefined) {
    throw new Error("missing schema");
  }
  return z.toJSONSchema(schema, { io: "input" });
}
