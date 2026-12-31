import type Anthropic from "@anthropic-ai/sdk";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  buildBaseline,
  parseArgs,
  runEval,
  type EvalConfig,
  type RunOptions,
} from "../../../evals/llm/run.js";
import { buildReport, type EvalRun } from "../../../evals/llm/report.js";
import type { JudgeResult } from "../../../evals/llm/judge.js";
import type {
  McpCallResult,
  McpTool,
  McpToolClient,
} from "../../../evals/llm/builder.js";

const GOOD_CODE = "export default function Screen() {\n  return null;\n}\n";
const TIMESTAMP = "2026-12-31T10:00:00.000Z";
const TIMESTAMP_FILE = "2026-12-31T10-00-00-000Z.json";
const BUILDER = "claude-builder-test";
const JUDGE = "claude-judge-test";

const config: EvalConfig = {
  builder: { model: BUILDER, effort: "medium", maxTurns: 3, maxTokens: 1000 },
  judge: { model: JUDGE, effort: "high", runs: 3, maxTokens: 4000 },
  concurrency: 2,
  prices: {
    [BUILDER]: { input: null, output: null, cacheRead: null, cacheWrite: null },
    [JUDGE]: { input: null, output: null, cacheRead: null, cacheWrite: null },
  },
};

const usage = (
  input: number,
  output: number,
  cacheRead: number | null = null,
  cacheWrite: number | null = null,
) => ({
  input_tokens: input,
  output_tokens: output,
  cache_read_input_tokens: cacheRead,
  cache_creation_input_tokens: cacheWrite,
});

// Picks the reply for a case from its prompt, so the concurrent pool cannot mix replies up.
// A queue per prompt hands out its replies in order.
function queued<T>(replies: Record<string, T[]>): (key: string) => T {
  const next: Record<string, number> = {};
  return (key) => {
    const index = next[key] ?? 0;
    next[key] = index + 1;
    const reply = replies[key]?.[index];
    if (reply === undefined) throw new Error(`no reply for ${key}`);
    return reply;
  };
}

// The judge message starts with "Request: <prompt>", so that line names the case.
const promptOfJudge = (text: string): string =>
  text.split("\n")[0]?.replace("Request: ", "") ?? "";

function anthropicStub(
  builder: Record<string, unknown[]>,
  judge: Record<string, unknown[]>,
): {
  anthropic: Pick<Anthropic, "messages">;
  builderRequests: Array<Record<string, unknown>>;
  judgeRequests: Array<Record<string, unknown>>;
} {
  const nextBuilder = queued(builder);
  const nextJudge = queued(judge);
  const builderRequests: Array<Record<string, unknown>> = [];
  const judgeRequests: Array<Record<string, unknown>> = [];
  const anthropic = {
    messages: {
      stream: (params: Record<string, unknown>) => {
        builderRequests.push(params);
        const prompt =
          (params.messages as Array<{ content: string }>)[0]?.content ?? "";
        const reply = nextBuilder(prompt);
        return { finalMessage: () => Promise.resolve(reply) };
      },
      parse: (params: Record<string, unknown>) => {
        judgeRequests.push(params);
        const messages = params.messages as Array<{ content: string }>;
        const reply = nextJudge(promptOfJudge(messages[0]?.content ?? ""));
        return reply instanceof Error
          ? Promise.reject(reply)
          : Promise.resolve(reply);
      },
    },
  } as unknown as Pick<Anthropic, "messages">;
  return { anthropic, builderRequests, judgeRequests };
}

const builderReply = (text: string) => ({
  stop_reason: "end_turn",
  content: [{ type: "text", text }],
  usage: usage(100, 50, 10, 5),
});
const judgeReply = (scores: [number, number, number, number, number]) => ({
  stop_reason: "end_turn",
  parsed_output: {
    components: { score: scores[0], reason: "components reason" },
    tokens: { score: scores[1], reason: "tokens reason" },
    accessibility: { score: scores[2], reason: "accessibility reason" },
    patternMatch: { score: scores[3], reason: "pattern reason" },
    requirements: { score: scores[4], reason: "requirements reason" },
  } satisfies Record<string, { score: number; reason: string }>,
  usage: usage(200, 20),
});

// Two judge runs disagree on one criterion, so the medians are visible in the result file.
const JUDGE_RUNS = [
  judgeReply([2, 3, 5, 4, 1]),
  judgeReply([4, 3, 5, 4, 2]),
  judgeReply([5, 3, 5, 4, 3]),
];
const JUDGE_RESULTS: JudgeResult[] = [
  {
    components: { score: 2, reason: "components reason" },
    tokens: { score: 3, reason: "tokens reason" },
    accessibility: { score: 5, reason: "accessibility reason" },
    patternMatch: { score: 4, reason: "pattern reason" },
    requirements: { score: 1, reason: "requirements reason" },
  },
  {
    components: { score: 4, reason: "components reason" },
    tokens: { score: 3, reason: "tokens reason" },
    accessibility: { score: 5, reason: "accessibility reason" },
    patternMatch: { score: 4, reason: "pattern reason" },
    requirements: { score: 2, reason: "requirements reason" },
  },
  {
    components: { score: 5, reason: "components reason" },
    tokens: { score: 3, reason: "tokens reason" },
    accessibility: { score: 5, reason: "accessibility reason" },
    patternMatch: { score: 4, reason: "pattern reason" },
    requirements: { score: 3, reason: "requirements reason" },
  },
];

// Stub MCP client: the top pattern and one validator warning for every screen.
function mcpStub(): McpToolClient & {
  calls: Array<{ name: string; arguments: Record<string, unknown> }>;
} {
  const calls: Array<{ name: string; arguments: Record<string, unknown> }> = [];
  return {
    calls,
    listTools: () => Promise.resolve({ tools: [] as McpTool[] }),
    callTool: (call): Promise<McpCallResult> => {
      calls.push(call);
      if (call.name === "recommend_pattern") {
        return Promise.resolve({
          structuredContent: {
            need: call.arguments.need,
            patterns: [
              {
                id: "trade-entry",
                name: "Trade entry",
                summary: "s",
                status: "approved",
                score: 1,
                matchReason: "m",
                components: [],
                layoutNotes: ["Two columns"],
                a11yNotes: ["Label each input"],
                exampleCode: "",
              },
            ],
          },
        });
      }
      return Promise.resolve({
        structuredContent: {
          valid: true,
          errorCount: 0,
          warningCount: 1,
          issues: [
            {
              rule: "hardcoded-color",
              severity: "warning",
              line: 3,
              column: 5,
              message: "Hard-coded color #fff.",
            },
          ],
        },
      });
    },
  };
}

const CASE_TRADE = {
  id: "J-01",
  prompt: "Build a trade entry form.",
  requirements: ["Symbol field", "a review step"],
};
const CASE_NO_CODE = {
  id: "J-02",
  prompt: "Build a login screen.",
  requirements: ["Email field"],
};

let dir: string;
beforeEach(async () => {
  dir = await mkdtemp(path.join(tmpdir(), "eval-run-"));
});
afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

function options(
  anthropic: Pick<Anthropic, "messages">,
  overrides: Partial<RunOptions> = {},
): RunOptions {
  return {
    config,
    cases: [CASE_TRADE, CASE_NO_CODE],
    builderPrompt: "BUILDER",
    judgePrompt: "JUDGE",
    rubric: "RUBRIC",
    anthropic,
    mcp: mcpStub(),
    gitSha: "abc123",
    now: () => new Date(TIMESTAMP),
    resultsDir: dir,
    ...overrides,
  };
}

// Builder replies: J-01 writes a screen, J-02 answers with no code block.
const builderReplies = {
  [CASE_TRADE.prompt]: [
    builderReply(`Here it is.\n\n\`\`\`tsx\n${GOOD_CODE}\`\`\`\n`),
  ],
  [CASE_NO_CODE.prompt]: [builderReply("I cannot write that.")],
};

describe("AC-EVAL-2 result file shape", () => {
  it("AC-EVAL-2 result file shape", async () => {
    const stub = anthropicStub(builderReplies, {
      [CASE_TRADE.prompt]: JUDGE_RUNS,
    });
    const run = await runEval(options(stub.anthropic));

    const expected = {
      generatedAt: TIMESTAMP,
      gitSha: "abc123",
      models: {
        builder: { model: BUILDER, effort: "medium" },
        judge: { model: JUDGE, effort: "high" },
      },
      runScore: 1.8,
      hardFails: ["J-02"],
      inconclusive: [],
      usage: {
        byModel: {
          [BUILDER]: { input: 200, output: 100, cacheRead: 20, cacheWrite: 10 },
          [JUDGE]: { input: 600, output: 60, cacheRead: 0, cacheWrite: 0 },
        },
        estimatedCostUsd: null,
      },
      cases: [
        {
          id: "J-01",
          outcome: "scored",
          code: GOOD_CODE,
          judgeRuns: JUDGE_RESULTS,
          medians: {
            components: 4,
            tokens: 3,
            accessibility: 5,
            patternMatch: 4,
            requirements: 2,
          },
          score: 3.6,
          toolCalls: [
            { name: "validate_code", arguments: { code: GOOD_CODE } },
          ],
          usage: {
            [BUILDER]: { input: 100, output: 50, cacheRead: 10, cacheWrite: 5 },
            [JUDGE]: { input: 600, output: 60, cacheRead: 0, cacheWrite: 0 },
          },
        },
        {
          id: "J-02",
          outcome: "hard-fail",
          hardFailReason: "no-code",
          judgeRuns: [],
          toolCalls: [],
          score: 0,
          usage: {
            [BUILDER]: { input: 100, output: 50, cacheRead: 10, cacheWrite: 5 },
          },
        },
      ],
    };

    expect(run.result).toEqual(expected);
    expect(run.summary).toEqual({
      models: expected.models,
      runScore: 1.8,
      hardFails: ["J-02"],
      inconclusive: [],
    });
    expect(run.resultPath).toBe(path.join(dir, TIMESTAMP_FILE));
    expect(JSON.parse(await readFile(run.resultPath, "utf8"))).toEqual(
      expected,
    );
    expect(
      JSON.parse(await readFile(path.join(dir, "latest.json"), "utf8")),
    ).toEqual(expected);
  });

  it("AC-EVAL-2 judge message carries the pattern and the validator warning", async () => {
    const stub = anthropicStub(builderReplies, {
      [CASE_TRADE.prompt]: JUDGE_RUNS,
    });
    await runEval(options(stub.anthropic));
    const [request] = stub.judgeRequests;
    const text =
      (request?.messages as Array<{ content: string }>)[0]?.content ?? "";
    expect(text).toContain(
      "Recommended pattern: Trade entry\nLayout notes:\n- Two columns\nAccessibility notes:\n- Label each input",
    );
    expect(text).toContain(
      "Validator warnings:\n- 3:5 hardcoded-color: Hard-coded color #fff.",
    );
    expect(text).toContain(`Code:\n\`\`\`tsx\n${GOOD_CODE}\n\`\`\``);
  });

  it("AC-EVAL-2 a case whose judge gives no usable result is recorded inconclusive and not scored", async () => {
    const refusal = {
      stop_reason: "refusal",
      parsed_output: null,
      usage: usage(200, 20),
    };
    const stub = anthropicStub(builderReplies, {
      [CASE_TRADE.prompt]: [JUDGE_RUNS[0], refusal, refusal],
    });
    const run = await runEval(options(stub.anthropic));

    expect(run.summary.inconclusive).toEqual(["J-01"]);
    expect(run.summary.hardFails).toEqual(["J-02"]);
    expect(run.summary.runScore).toBe(0);
    expect(run.result.cases[0]).toMatchObject({
      id: "J-01",
      outcome: "inconclusive",
    });
    expect(run.result.cases[0]?.score).toBeUndefined();
  });
});

describe("FR-062-1 record-baseline output", () => {
  it("FR-062-1 record-baseline output", async () => {
    const stub = anthropicStub(builderReplies, {
      [CASE_TRADE.prompt]: JUDGE_RUNS,
    });
    const run = await runEval(options(stub.anthropic, { cases: [CASE_TRADE] }));

    expect(buildBaseline(run, config.judge.runs, config)).toEqual({
      recordedAt: "2026-12-31",
      gitSha: "abc123",
      builder: { model: BUILDER, effort: "medium" },
      judge: { model: JUDGE, effort: "high", runs: 3 },
      cases: { "J-01": 3.6 },
      average: 3.6,
    });
  });
});

describe("FR-062-2 Markdown report", () => {
  const run: EvalRun = {
    resultPath: "unused.json",
    summary: {
      models: {
        builder: { model: BUILDER, effort: "medium" },
        judge: { model: JUDGE, effort: "high" },
      },
      runScore: 2.1,
      hardFails: ["J-02"],
      inconclusive: [],
    },
    result: {
      generatedAt: TIMESTAMP,
      gitSha: "abc123",
      models: {
        builder: { model: BUILDER, effort: "medium" },
        judge: { model: JUDGE, effort: "high" },
      },
      runScore: 2.1,
      hardFails: ["J-02"],
      inconclusive: [],
      usage: {
        byModel: {
          [JUDGE]: { input: 1200, output: 300, cacheRead: 40, cacheWrite: 10 },
        },
        estimatedCostUsd: null,
      },
      cases: [
        {
          id: "J-01",
          outcome: "scored",
          judgeRuns: [],
          score: 4.2,
          toolCalls: [],
          usage: {},
        },
        {
          id: "J-02",
          outcome: "hard-fail",
          judgeRuns: [],
          score: 0,
          toolCalls: [],
          usage: {},
        },
      ],
    },
  };
  const baseline = {
    recordedAt: "2026-12-01",
    gitSha: "def456",
    builder: { model: BUILDER, effort: "medium" },
    judge: { model: JUDGE, effort: "high", runs: 3 },
    cases: { "J-01": 4.0, "J-02": 3.8 },
    average: 3.9,
  };

  it("FR-062-2 Markdown report", () => {
    expect(buildReport(run, baseline, config.prices)).toBe(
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
    const priced = {
      [JUDGE]: { input: 3, output: 15, cacheRead: 0.3, cacheWrite: 3.75 },
    };
    expect(buildReport(run, undefined, priced)).toBe(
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
});

describe("parseArgs", () => {
  it("FR-062-1 parseArgs reads --record-baseline and --compare and rejects anything else", () => {
    expect(parseArgs([])).toEqual({ recordBaseline: false });
    expect(parseArgs(["--record-baseline"])).toEqual({ recordBaseline: true });
    expect(parseArgs(["--compare", "specs/baselines/x.json"])).toEqual({
      recordBaseline: false,
      compare: "specs/baselines/x.json",
    });
    expect(() => parseArgs(["--verbose"])).toThrow(
      "unknown argument: --verbose",
    );
  });
});
