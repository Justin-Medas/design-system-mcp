import Anthropic from "@anthropic-ai/sdk";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  buildCase,
  startServer,
  type BuilderConfig,
  type HardFailReason,
  type McpToolClient,
} from "./builder.js";
import {
  judgeCase,
  judgeScores,
  type JudgeConfig,
  type JudgeResult,
  type PatternNote,
} from "./judge.js";
import {
  CRITERIA,
  caseScore,
  compare,
  median,
  runScore,
  type Baseline,
  type JudgeScores,
  type RunSummary,
  type Setting,
} from "./score.js";

// specs/03 §3.2 (harness), §3.7 (output and cost), §5 (baseline and thresholds).
// The MCP client, the Anthropic client, the prompts and the clock are passed in, so tests run with stubs.

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../..");
const BASELINE_FILE = path.join(root, "specs", "baselines", "llm-eval-baseline.json");
const RESULTS_DIR = path.join(here, "results");

export interface Price {
  input: number | null;
  output: number | null;
  cacheRead: number | null;
  cacheWrite: number | null;
}

export interface EvalConfig {
  builder: BuilderConfig & { model: string };
  judge: JudgeConfig;
  concurrency: number;
  prices: Record<string, Price>;
}

export interface EvalCase {
  id: string;
  prompt: string;
  requirements: string[];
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

export interface RunOptions {
  config: EvalConfig;
  cases: EvalCase[];
  builderPrompt: string;
  judgePrompt: string;
  rubric: string;
  anthropic: Pick<Anthropic, "messages">;
  mcp: McpToolClient;
  gitSha: string;
  now: () => Date;
  resultsDir: string;
}

// Runs `fn` over `items` with at most `size` in flight; results keep the input order.
async function mapPool<T, R>(items: readonly T[], size: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array<R>(items.length);
  let next = 0;
  const worker = async (): Promise<void> => {
    while (next < items.length) {
      const index = next++;
      results[index] = await fn(items[index] as T);
    }
  };
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, worker));
  return results;
}

function addUsage(map: UsageByModel, model: string, usage: Anthropic.Usage): void {
  const current = map[model] ?? { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 };
  map[model] = {
    input: current.input + usage.input_tokens,
    output: current.output + usage.output_tokens,
    cacheRead: current.cacheRead + (usage.cache_read_input_tokens ?? 0),
    cacheWrite: current.cacheWrite + (usage.cache_creation_input_tokens ?? 0),
  };
}

// Wraps the Anthropic client so every finished model call adds its usage to `sink`.
export function meterAnthropic(anthropic: Pick<Anthropic, "messages">, sink: UsageByModel): Pick<Anthropic, "messages"> {
  const record = (model: string, message: { usage?: Anthropic.Usage }): void => {
    if (message.usage !== undefined) addUsage(sink, model, message.usage);
  };
  const messages = {
    stream: (params: Parameters<Anthropic["messages"]["stream"]>[0]) => {
      const stream = anthropic.messages.stream(params);
      return {
        finalMessage: async () => {
          const message = await stream.finalMessage();
          record(params.model, message);
          return message;
        },
      };
    },
    parse: async (params: Parameters<Anthropic["messages"]["parse"]>[0]) => {
      const message = await anthropic.messages.parse(params);
      record(params.model, message);
      return message;
    },
  };
  return { messages } as unknown as Pick<Anthropic, "messages">;
}

// Wraps the MCP client so every tool call the builder makes is kept in `calls`.
export function recordCalls(mcp: McpToolClient, calls: ToolCall[]): McpToolClient {
  return {
    listTools: () => mcp.listTools(),
    callTool: (params) => {
      calls.push({ name: params.name, arguments: params.arguments });
      return mcp.callTool(params);
    },
  };
}

interface ValidatorIssue {
  severity: string;
  line: number;
  column: number;
  rule: string;
  message: string;
}

// The top pattern from recommend_pattern for the case prompt (specs/03 §3.5), or undefined.
async function topPattern(mcp: McpToolClient, prompt: string): Promise<PatternNote | undefined> {
  const result = await mcp.callTool({ name: "recommend_pattern", arguments: { need: prompt } });
  const top = (result.structuredContent as { patterns?: PatternNote[] } | undefined)?.patterns?.[0];
  if (top === undefined) return undefined;
  return { name: top.name, layoutNotes: top.layoutNotes, a11yNotes: top.a11yNotes };
}

// The validate_code warnings for the code, one formatted line each.
async function warningsFor(mcp: McpToolClient, code: string): Promise<string[]> {
  const result = await mcp.callTool({ name: "validate_code", arguments: { code } });
  const issues = (result.structuredContent as { issues?: ValidatorIssue[] } | undefined)?.issues ?? [];
  return issues
    .filter((issue) => issue.severity === "warning")
    .map((issue) => `${issue.line}:${issue.column} ${issue.rule}: ${issue.message}`);
}

function medians(runs: readonly JudgeScores[]): JudgeScores {
  const result = {} as JudgeScores;
  for (const criterion of CRITERIA) {
    result[criterion] = median(runs.map((run) => run[criterion]));
  }
  return result;
}

async function runCase(options: RunOptions, testCase: EvalCase): Promise<CaseRecord> {
  const toolCalls: ToolCall[] = [];
  const usage: UsageByModel = {};
  const built = await buildCase({
    caseId: testCase.id,
    prompt: testCase.prompt,
    systemPrompt: options.builderPrompt,
    config: options.config.builder,
    anthropic: meterAnthropic(options.anthropic, usage),
    mcp: recordCalls(options.mcp, toolCalls),
  });
  const base = { id: testCase.id, toolCalls, usage, judgeRuns: [] };
  if (built.status === "inconclusive") return { ...base, outcome: "inconclusive" };
  if (built.status === "hard-fail") {
    return { ...base, outcome: "hard-fail", hardFailReason: built.reason, score: 0 };
  }
  const judged = await judgeCase({
    prompt: testCase.prompt,
    requirements: testCase.requirements,
    rubric: options.rubric,
    pattern: await topPattern(options.mcp, testCase.prompt),
    warnings: await warningsFor(options.mcp, built.code),
    code: built.code,
    systemPrompt: options.judgePrompt,
    config: options.config.judge,
    anthropic: meterAnthropic(options.anthropic, usage),
  });
  if (judged.status === "inconclusive") return { ...base, outcome: "inconclusive" };
  const scores = judged.runs.map(judgeScores);
  return {
    ...base,
    outcome: "scored",
    code: built.code,
    judgeRuns: judged.runs,
    medians: medians(scores),
    score: caseScore(scores),
  };
}

function sumUsage(byModel: UsageByModel): Usage {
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

function mergeUsage(cases: readonly CaseRecord[]): UsageByModel {
  const merged: UsageByModel = {};
  for (const record of cases) {
    for (const [model, usage] of Object.entries(record.usage)) {
      addUsage(merged, model, {
        input_tokens: usage.input,
        output_tokens: usage.output,
        cache_read_input_tokens: usage.cacheRead,
        cache_creation_input_tokens: usage.cacheWrite,
      } as Anthropic.Usage);
    }
  }
  return merged;
}

/** Runs every case, writes the result files and returns the run (specs/03 §3.2, §3.7). */
export async function runEval(options: RunOptions): Promise<EvalRun> {
  const cases = await mapPool(options.cases, options.config.concurrency, (testCase) => runCase(options, testCase));
  const generatedAt = options.now().toISOString();
  const models = {
    builder: { model: options.config.builder.model, effort: options.config.builder.effort },
    judge: { model: options.config.judge.model, effort: options.config.judge.effort },
  };
  const scored = cases.filter((record) => record.outcome !== "inconclusive");
  const summary: RunSummary = {
    models,
    runScore: scored.length === 0 ? 0 : runScore(scored.map((record) => ({
      hardFailed: record.outcome === "hard-fail",
      score: record.score ?? 0,
    }))),
    hardFails: cases.filter((record) => record.outcome === "hard-fail").map((record) => record.id),
    inconclusive: cases.filter((record) => record.outcome === "inconclusive").map((record) => record.id),
  };
  const byModel = mergeUsage(cases);
  const result: ResultFile = {
    generatedAt,
    gitSha: options.gitSha,
    models,
    runScore: summary.runScore,
    hardFails: summary.hardFails,
    inconclusive: summary.inconclusive,
    usage: { byModel, estimatedCostUsd: estimateCost(byModel, options.config.prices) ?? null },
    cases,
  };
  const body = `${JSON.stringify(result, null, 2)}\n`;
  const resultPath = path.join(options.resultsDir, `${generatedAt.replace(/[:.]/g, "-")}.json`);
  await mkdir(options.resultsDir, { recursive: true });
  await writeFile(resultPath, body);
  await writeFile(path.join(options.resultsDir, "latest.json"), body);
  return { result, summary, resultPath };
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

/** The baseline file for this run (specs/03 §5). Only a run with no hard fails and no inconclusive case is recorded. */
export function buildBaseline(run: EvalRun, judgeRuns: number, config: EvalConfig): BaselineFile {
  const cases: Record<string, number> = {};
  for (const record of run.result.cases) cases[record.id] = record.score ?? 0;
  return {
    recordedAt: run.result.generatedAt.slice(0, 10),
    gitSha: run.result.gitSha,
    builder: { model: config.builder.model, effort: config.builder.effort },
    judge: { model: config.judge.model, effort: config.judge.effort, runs: judgeRuns },
    cases,
    average: run.result.runScore,
  };
}

export interface CliArgs {
  compare?: string;
  recordBaseline: boolean;
}

/** Reads --compare <file> and --record-baseline. Anything else is an error. */
export function parseArgs(argv: readonly string[]): CliArgs {
  const args: CliArgs = { recordBaseline: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--record-baseline") args.recordBaseline = true;
    else if (arg === "--compare" && argv[i + 1] !== undefined) args.compare = argv[++i];
    else throw new Error(`unknown argument: ${arg ?? ""}`);
  }
  return args;
}

function gitHead(): string {
  return execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8", cwd: root }).trim();
}

async function readJson<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(file, "utf8")) as T;
}

/** The command line: exit 0 ok, 1 failed check, 2 inconclusive (specs/03 §5). */
export async function main(argv: readonly string[]): Promise<number> {
  const args = parseArgs(argv);
  if (process.env.ANTHROPIC_API_KEY === undefined) {
    process.stderr.write("ANTHROPIC_API_KEY is not set\n");
    return 1;
  }
  const evalsDir = here;
  const config = await readJson<EvalConfig>(path.join(evalsDir, "config.json"));
  const cases = await readJson<EvalCase[]>(path.join(evalsDir, "cases.json"));
  const builderPrompt = await readFile(path.join(evalsDir, "prompts", "builder-system.md"), "utf8");
  const judgePrompt = await readFile(path.join(evalsDir, "prompts", "judge-system.md"), "utf8");
  const rubric = await readFile(path.join(evalsDir, "rubric.md"), "utf8");
  const baselineFile = args.compare ?? BASELINE_FILE;
  const baseline = existsSync(baselineFile) ? await readJson<BaselineFile>(baselineFile) : undefined;

  const server = await startServer();
  let run: EvalRun;
  try {
    run = await runEval({
      config,
      cases,
      builderPrompt,
      judgePrompt,
      rubric,
      anthropic: new Anthropic(),
      mcp: server.client as unknown as McpToolClient,
      gitSha: gitHead(),
      now: () => new Date(),
      resultsDir: RESULTS_DIR,
    });
  } finally {
    await server.close();
  }
  process.stdout.write(`${buildReport(run, baseline, config.prices)}\n`);

  if (args.recordBaseline) {
    if (run.summary.inconclusive.length > 0) {
      process.stderr.write("inconclusive: no usable model answer after a retry\n");
      return 2;
    }
    if (run.summary.hardFails.length > 0) {
      process.stderr.write("baseline not recorded: the run has hard fails\n");
      return 1;
    }
    await writeFile(BASELINE_FILE, `${JSON.stringify(buildBaseline(run, config.judge.runs, config), null, 2)}\n`);
    return 0;
  }
  if (args.compare === undefined) return run.summary.inconclusive.length > 0 ? 2 : 0;
  const verdict = compare(run.summary, baseline);
  for (const message of verdict.messages) process.stdout.write(`${message}\n`);
  return verdict.exitCode;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = await main(process.argv.slice(2));
}
