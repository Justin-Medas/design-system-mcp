import { describe, expect, it } from "vitest";
import {
  buildReport,
  estimateCost,
  sumUsage,
  type BaselineFile,
  type EvalRun,
  type Price,
  type UsageByModel,
} from "../../../evals/llm/report.js";

const TIMESTAMP = "2026-12-31T10:00:00.000Z";
const BUILDER = "claude-builder-test";
const JUDGE = "claude-judge-test";

const run: EvalRun = {
  resultPath: "unused.json",
  summary: {
    models: { builder: { model: BUILDER, effort: "medium" }, judge: { model: JUDGE, effort: "high" } },
    runScore: 2.1,
    hardFails: ["J-02"],
    inconclusive: [],
  },
  result: {
    generatedAt: TIMESTAMP,
    gitSha: "abc123",
    models: { builder: { model: BUILDER, effort: "medium" }, judge: { model: JUDGE, effort: "high" } },
    runScore: 2.1,
    hardFails: ["J-02"],
    inconclusive: [],
    usage: { byModel: { [JUDGE]: { input: 1200, output: 300, cacheRead: 40, cacheWrite: 10 } }, estimatedCostUsd: null },
    cases: [
      { id: "J-01", outcome: "scored", judgeRuns: [], score: 4.2, toolCalls: [], usage: {} },
      { id: "J-02", outcome: "hard-fail", judgeRuns: [], score: 0, toolCalls: [], usage: {} },
    ],
  },
};

const baseline: BaselineFile = {
  recordedAt: "2026-12-01",
  gitSha: "def456",
  builder: { model: BUILDER, effort: "medium" },
  judge: { model: JUDGE, effort: "high", runs: 3 },
  cases: { "J-01": 4.0, "J-02": 3.8 },
  average: 3.9,
};

const NULL_PRICE: Price = { input: null, output: null, cacheRead: null, cacheWrite: null };
const JUDGE_PRICE: Price = { input: 3, output: 15, cacheRead: 0.3, cacheWrite: 3.75 };

describe("FR-062-2 Markdown report", () => {
  it("FR-062-2 Markdown report", () => {
    expect(buildReport(run, baseline, { [JUDGE]: NULL_PRICE })).toBe(
      [
        "| Case | Score | Baseline | Difference |",
        "|---|---|---|---|",
        "| J-01 | 4.20 | 4.00 | +0.20 |",
        "| J-02 | 0.00 | 3.80 | -3.80 |",
        "| **Run** | 2.10 | 3.90 | -1.80 |",
        "",
        "Input tokens: 1200",
        "Output tokens: 300",
        "Cache tokens: 50 (read 40, written 10)",
        "Estimated cost: not measured",
      ].join("\n"),
    );
  });

  it("FR-062-2 report shows n/a without a baseline and the dollar estimate when every price is set", () => {
    expect(buildReport(run, undefined, { [JUDGE]: JUDGE_PRICE })).toBe(
      [
        "| Case | Score | Baseline | Difference |",
        "|---|---|---|---|",
        "| J-01 | 4.20 | n/a | n/a |",
        "| J-02 | 0.00 | n/a | n/a |",
        "| **Run** | 2.10 | n/a | n/a |",
        "",
        "Input tokens: 1200",
        "Output tokens: 300",
        "Cache tokens: 50 (read 40, written 10)",
        "Estimated cost: $0.0081",
      ].join("\n"),
    );
  });

  it("FR-062-2 report totals every model's tokens and says not measured while any used price is null", () => {
    const twoModels: EvalRun = {
      ...run,
      result: {
        ...run.result,
        usage: {
          byModel: {
            [JUDGE]: { input: 1200, output: 300, cacheRead: 40, cacheWrite: 10 },
            [BUILDER]: { input: 1000, output: 100, cacheRead: 0, cacheWrite: 0 },
          },
          estimatedCostUsd: null,
        },
      },
    };
    const oneNull = { [JUDGE]: JUDGE_PRICE, [BUILDER]: { ...JUDGE_PRICE, cacheWrite: null } };
    const report = buildReport(twoModels, undefined, oneNull);
    expect(report.split("\n").slice(-4)).toEqual([
      "Input tokens: 2200",
      "Output tokens: 400",
      "Cache tokens: 50 (read 40, written 10)",
      "Estimated cost: not measured",
    ]);
  });

  it("FR-062-2 report says not measured when a model used has no price entry", () => {
    expect(buildReport(run, undefined, {})).toContain("Estimated cost: not measured");
  });
});

describe("FR-062-2 token totals and cost estimate", () => {
  const byModel: UsageByModel = {
    [JUDGE]: { input: 1200, output: 300, cacheRead: 40, cacheWrite: 10 },
    [BUILDER]: { input: 1000, output: 100, cacheRead: 5, cacheWrite: 6 },
  };

  it("FR-062-2 sumUsage adds every model's input, output and cache tokens", () => {
    expect(sumUsage(byModel)).toEqual({ input: 2200, output: 400, cacheRead: 45, cacheWrite: 16 });
  });

  it("FR-062-2 sumUsage of no models is all zero", () => {
    expect(sumUsage({})).toEqual({ input: 0, output: 0, cacheRead: 0, cacheWrite: 0 });
  });

  it("FR-062-2 estimateCost prices each token kind per million tokens", () => {
    const single = { [JUDGE]: { input: 1_000_000, output: 1_000_000, cacheRead: 1_000_000, cacheWrite: 1_000_000 } };
    expect(estimateCost(single, { [JUDGE]: { input: 2, output: 3, cacheRead: 0.5, cacheWrite: 4 } })).toBe(9.5);
  });

  it("FR-062-2 estimateCost is undefined when any used price is null or the model has no price", () => {
    expect(estimateCost({ [JUDGE]: { input: 1, output: 1, cacheRead: 1, cacheWrite: 1 } }, { [JUDGE]: NULL_PRICE })).toBeUndefined();
    expect(estimateCost({ [JUDGE]: { input: 1, output: 1, cacheRead: 1, cacheWrite: 1 } }, {})).toBeUndefined();
    expect(
      estimateCost({ [JUDGE]: { input: 1, output: 1, cacheRead: 1, cacheWrite: 1 } }, {
        [JUDGE]: { ...JUDGE_PRICE, output: null },
      }),
    ).toBeUndefined();
  });
});
