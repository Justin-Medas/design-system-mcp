import type { HardFailReason } from "./builder.js";
import type { JudgeResult } from "./judge.js";
import type { Baseline, JudgeScores, RunSummary, Setting } from "./score.js";

// specs/03 §3.7: the result file types, the token totals, the cost estimate and the Markdown report.
// Pure: no file, process or network access.

export interface Price {
  input: number | null;
  output: number | null;
  cacheRead: number | null;
  cacheWrite: number | null;
}

export interface Usage {
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite: number;
}

export type UsageByModel = Record<string, Usage>;

export interface ToolCall {
  name: string;
  arguments: Record<string, unknown>;
}

export interface CaseRecord {
  id: string;
  outcome: "scored" | "hard-fail" | "inconclusive";
  hardFailReason?: HardFailReason;
  code?: string;
  judgeRuns: JudgeResult[];
  medians?: JudgeScores;
  score?: number;
  toolCalls: ToolCall[];
  usage: UsageByModel;
}

export interface ResultFile {
  generatedAt: string;
  gitSha: string;
  models: { builder: Setting; judge: Setting };
  runScore: number;
  hardFails: string[];
  inconclusive: string[];
  usage: { byModel: UsageByModel; estimatedCostUsd: number | null };
  cases: CaseRecord[];
}

export interface EvalRun {
  result: ResultFile;
  summary: RunSummary;
  resultPath: string;
}

export interface BaselineFile extends Baseline {
  recordedAt: string;
  gitSha: string;
  judge: Setting & { runs: number };
  cases: Record<string, number>;
}

export function sumUsage(byModel: UsageByModel): Usage {
  const total: Usage = { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
  for (const usage of Object.values(byModel)) {
    total.input += usage.input;
    total.output += usage.output;
    total.cacheRead += usage.cacheRead;
    total.cacheWrite += usage.cacheWrite;
  }
  return total;
}

// Dollar estimate from the price table; undefined ("not measured") when any price a model used is null.
export function estimateCost(byModel: UsageByModel, prices: Record<string, Price>): number | undefined {
  let cost = 0;
  for (const [model, usage] of Object.entries(byModel)) {
    const price = prices[model];
    if (price === undefined) return undefined;
    const { input, output, cacheRead, cacheWrite } = price;
    if (input === null || output === null || cacheRead === null || cacheWrite === null) return undefined;
    cost +=
      (usage.input * input + usage.output * output + usage.cacheRead * cacheRead + usage.cacheWrite * cacheWrite) /
      1_000_000;
  }
  return cost;
}

const signed = (value: number): string => `${value >= 0 ? "+" : ""}${value.toFixed(2)}`;

/** The Markdown report (specs/03 §3.7): case scores, run score, baseline, difference and token totals. */
export function buildReport(run: EvalRun, baseline: BaselineFile | undefined, prices: Record<string, Price>): string {
  const { result } = run;
  const rows = result.cases.map((record) => {
    const score =
      record.outcome === "inconclusive" ? "inconclusive" : (record.score ?? 0).toFixed(2);
    const base = baseline?.cases[record.id];
    const diff =
      base === undefined || record.outcome === "inconclusive" ? undefined : (record.score ?? 0) - base;
    return `| ${record.id} | ${score} | ${base === undefined ? "n/a" : base.toFixed(2)} | ${diff === undefined ? "n/a" : signed(diff)} |`;
  });
  const runDiff = baseline === undefined ? undefined : result.runScore - baseline.average;
  const total = sumUsage(result.usage.byModel);
  const cost = estimateCost(result.usage.byModel, prices);
  return [
    "| Case | Score | Baseline | Difference |",
    "|---|---|---|---|",
    ...rows,
    `| **Run** | ${result.runScore.toFixed(2)} | ${baseline === undefined ? "n/a" : baseline.average.toFixed(2)} | ${runDiff === undefined ? "n/a" : signed(runDiff)} |`,
    "",
    `Input tokens: ${total.input}`,
    `Output tokens: ${total.output}`,
    `Cache tokens: ${total.cacheRead + total.cacheWrite} (read ${total.cacheRead}, written ${total.cacheWrite})`,
    cost === undefined ? "Estimated cost: not measured" : `Estimated cost: $${cost.toFixed(4)}`,
  ].join("\n");
}
