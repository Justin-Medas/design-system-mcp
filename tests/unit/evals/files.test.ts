import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const root = new URL("../../../", import.meta.url);
const read = (path: string): string => readFileSync(new URL(path, root), "utf8");

// The fenced block that follows the marker line in specs/03 (exact text).
function fencedAfter(spec: string, marker: string): string {
  const start = spec.indexOf("```\n", spec.indexOf(marker)) + 4;
  const end = spec.indexOf("\n```", start);
  return `${spec.slice(start, end)}\n`;
}

describe("FR-060-1 eval files", () => {
  it("FR-060-1 prompts, rubric, cases and config match specs/03", () => {
    const spec = read("specs/03-eval-cases.md");

    expect(read("evals/llm/prompts/builder-system.md")).toBe(
      fencedAfter(spec, "`evals/llm/prompts/builder-system.md`, exact text:"),
    );
    expect(read("evals/llm/prompts/judge-system.md")).toBe(
      fencedAfter(spec, "`evals/llm/prompts/judge-system.md`, exact text:"),
    );
    expect(read("evals/llm/rubric.md")).toBe(fencedAfter(spec, "`evals/llm/rubric.md`, exact text:"));

    expect(JSON.parse(read("evals/llm/cases.json"))).toEqual([
      {
        id: "J-01",
        prompt: "Build a login screen with email, password and a remember me option.",
        requirements: ["Email field", "password field", "remember-me checkbox", "submit button"],
      },
      {
        id: "J-02",
        prompt: "Build a trade entry form: symbol, buy or sell, quantity, order type, review step.",
        requirements: ["Symbol field", "buy/sell choice", "quantity field", "order type choice", "a review step before submitting"],
      },
      {
        id: "J-03",
        prompt: "Build an account overview showing checking and savings balances.",
        requirements: ["Checking balance", "savings balance", "each with its account name"],
      },
      {
        id: "J-04",
        prompt: "Build a transaction history table with date filter and search.",
        requirements: ["Table of transactions with date, description and amount", "a date filter", "a search field"],
      },
      {
        id: "J-05",
        prompt: "Build a portfolio dashboard with holdings and a performance summary.",
        requirements: ["Holdings list or table", "a performance summary (value and change)"],
      },
    ]);

    const nullPrices = { input: null, output: null, cacheRead: null, cacheWrite: null };
    expect(JSON.parse(read("evals/llm/config.json"))).toEqual({
      builder: { model: "claude-sonnet-5-5", effort: "medium", maxTurns: 15, maxTokens: 32000 },
      judge: { model: "claude-opus-5-5", effort: "high", runs: 3, maxTokens: 16000 },
      concurrency: 2,
      prices: { "claude-sonnet-5-5": nullPrices, "claude-opus-5-5": nullPrices },
    });
  });
});
