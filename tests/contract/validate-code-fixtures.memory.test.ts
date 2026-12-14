import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { afterEach, describe, expect, it } from "vitest";
import { loadData } from "../../src/data/load.js";
import { callToolRaw, connectMemory, type MemoryConnection } from "../helpers/memory-client.js";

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

function fixture(name: string): { code: string; expected: unknown } {
  const base = resolve("tests/fixtures/code", name);
  return {
    code: readFileSync(`${base}.tsx`, "utf8"),
    expected: JSON.parse(readFileSync(`${base}.expected.json`, "utf8")) as unknown,
  };
}

describe("validate_code fixtures", () => {
  it("AC-VC-1 known-bad.tsx gives exactly the specs/06 §12.1 issues, counts and fixes", async () => {
    const client = await connect();
    const { code, expected } = fixture("known-bad");
    const result = await callToolRaw(client, "validate_code", { code });
    expect(result.isError).toBeUndefined();
    expect(result.structuredContent).toEqual(expected);
    const issues = (result.structuredContent as { issues: { rule: string; line: number; column: number }[] }).issues;
    expect(issues.map((i) => [i.rule, i.line, i.column])).toEqual([
      ["unknown-component", 1, 46],
      ["hardcoded-color", 6, 23],
      ["hardcoded-spacing", 6, 43],
      ["invalid-variant", 7, 23],
      ["unknown-prop", 7, 29],
      ["a11y-missing-label", 8, 7],
      ["a11y-icon-button-label", 9, 7],
    ]);
  });

  it("AC-VC-2 known-good.tsx is valid with no issues", async () => {
    const client = await connect();
    const { code, expected } = fixture("known-good");
    const result = await callToolRaw(client, "validate_code", { code });
    expect(result.isError).toBeUndefined();
    expect(result.structuredContent).toEqual(expected);
    expect(result.structuredContent).toMatchObject({ valid: true, errorCount: 0, warningCount: 0, issues: [] });
  });

  it("FR-046 parse-error.tsx matches its expected.json through validate_code", async () => {
    const client = await connect();
    const { code, expected } = fixture("parse-error");
    const result = await callToolRaw(client, "validate_code", { code });
    expect(result.isError).toBeUndefined();
    expect(result.structuredContent).toEqual(expected);
  });

  it("FR-046 every tests/fixtures/code/*.tsx matches its expected.json through validate_code", async () => {
    const names = readdirSync(resolve("tests/fixtures/code"))
      .filter((f) => f.endsWith(".tsx"))
      .map((f) => f.slice(0, -".tsx".length))
      .sort();
    expect(names).toEqual(["known-bad", "known-good", "parse-error"]);
    for (const name of names) {
      const client = await connect();
      const { code, expected } = fixture(name);
      const result = await callToolRaw(client, "validate_code", { code });
      expect(result.isError, name).toBeUndefined();
      expect(result.structuredContent, name).toEqual(expected);
    }
  });
});
