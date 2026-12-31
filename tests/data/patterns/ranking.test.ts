import { describe, expect, it } from "vitest";
import { loadData } from "../../../src/data/load.js";
import { callToolRaw, connectMemory, type MemoryConnection } from "../../helpers/memory-client.js";

const data = loadData("data");
const logger = { error: () => undefined, warn: () => undefined, info: () => undefined, debug: () => undefined };

interface Ranked {
  id: string;
  score: number;
  matchReason: string;
}

async function rankedFor(need: string): Promise<Ranked[]> {
  const connection: MemoryConnection = await connectMemory({ data, logger });
  try {
    const result = await callToolRaw(connection.client, "recommend_pattern", { need });
    expect(result.isError).toBeUndefined();
    const output = result.structuredContent as { patterns: Array<Record<string, unknown>> };
    return output.patterns.map((p) => ({
      id: p.id as string,
      score: p.score as number,
      matchReason: p.matchReason as string,
    }));
  } finally {
    await connection.close();
  }
}

describe("recommend_pattern scores against data/ (specs/09 §1)", () => {
  it("AC-RP-7 sign in screen scores login 13", async () => {
    const ranked = await rankedFor("sign in screen");
    expect(ranked[0]?.id).toBe("login");
    expect(ranked[0]?.score).toBe(13);
  });

  it("AC-RP-7 place a stock trade scores trade-entry 9", async () => {
    const ranked = await rankedFor("place a stock trade");
    expect(ranked[0]?.id).toBe("trade-entry");
    expect(ranked[0]?.score).toBe(9);
  });

  it("AC-RP-7 list of recent transactions scores transaction-history 19 and account-overview 3 next", async () => {
    const ranked = await rankedFor("list of recent transactions");
    expect(ranked.slice(0, 2).map((r) => [r.id, r.score])).toEqual([
      ["transaction-history", 19],
      ["account-overview", 3],
    ]);
  });

  it("AC-RP-7 account balances overview scores account-overview 19 and dashboard and transaction-history 3 next", async () => {
    const ranked = await rankedFor("account balances overview");
    expect(ranked.slice(0, 3).map((r) => [r.id, r.score])).toEqual([
      ["account-overview", 19],
      ["dashboard", 3],
      ["transaction-history", 3],
    ]);
  });

  it("AC-RP-7 portfolio dashboard with holdings scores dashboard 19", async () => {
    const ranked = await rankedFor("portfolio dashboard with holdings");
    expect(ranked[0]?.id).toBe("dashboard");
    expect(ranked[0]?.score).toBe(19);
  });
});

describe("recommend_pattern ranking against data/", () => {
  it("AC-RP-1 every trigger of every pattern ranks its pattern first against data/", async () => {
    expect(data.patterns.map((p) => p.id).sort()).toEqual([
      "account-overview",
      "dashboard",
      "login",
      "trade-entry",
      "transaction-history",
    ]);
    const connection = await connectMemory({ data, logger });
    try {
      for (const pattern of data.patterns) {
        for (const trigger of pattern.triggers) {
          const result = await callToolRaw(connection.client, "recommend_pattern", { need: trigger });
          const output = result.structuredContent as { patterns: Array<{ id: string }> };
          expect(output.patterns[0]?.id, `trigger "${trigger}"`).toBe(pattern.id);
        }
      }
    } finally {
      await connection.close();
    }
  });
});
