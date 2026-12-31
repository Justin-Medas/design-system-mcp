import type Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { describe, expect, it } from "vitest";
import {
  JudgeResult as JudgeResultSchema,
  judgeCase,
  judgeMessage,
  judgeScores,
  type JudgeConfig,
  type JudgeInput,
  type JudgeResult,
} from "../../../evals/llm/judge.js";

// Stub judge client: each parse call takes the next reply. An Error reply makes parse throw
// (the SDK throws on a cut-off reply or a schema mismatch); anything else is returned.
type Reply = { stop_reason: string; parsed_output: unknown } | Error;

function judgeStub(replies: Reply[]): {
  anthropic: Pick<Anthropic, "messages">;
  requests: Array<Record<string, unknown>>;
} {
  const requests: Array<Record<string, unknown>> = [];
  let next = 0;
  const anthropic = {
    messages: {
      parse: (params: Record<string, unknown>) => {
        requests.push(params);
        const reply = replies[next++];
        if (reply === undefined) throw new Error("unexpected judge call");
        return reply instanceof Error ? Promise.reject(reply) : Promise.resolve(reply);
      },
    },
  } as unknown as Pick<Anthropic, "messages">;
  return { anthropic, requests };
}

const criterion = (score: number, reason: string) => ({ score, reason });
const GOOD: JudgeResult = {
  components: criterion(4, "Table for the rows."),
  tokens: criterion(3, "One literal color."),
  accessibility: criterion(5, "Every input labelled."),
  patternMatch: criterion(4, "Close to the trade entry pattern."),
  requirements: criterion(2, "Review step missing."),
};
const ok = (result: JudgeResult = GOOD): Reply => ({ stop_reason: "end_turn", parsed_output: result });

const config: JudgeConfig = { model: "claude-judge-test", effort: "high", runs: 1, maxTokens: 4000 };

function input(anthropic: Pick<Anthropic, "messages">, overrides: Partial<JudgeInput> = {}): JudgeInput {
  return {
    prompt: "Build a trade entry form.",
    requirements: ["Symbol field", "a review step"],
    rubric: "RUBRIC TEXT",
    pattern: { name: "Trade entry", layoutNotes: ["Two columns"], a11yNotes: ["Label each input"] },
    warnings: ["3:5 hardcoded-color: Hard-coded color #fff."],
    code: "export default function Screen() {\n  return null;\n}\n",
    systemPrompt: "SYSTEM TEXT",
    config,
    anthropic,
    ...overrides,
  };
}

describe("AC-EVAL-2 judge message order and parsed result", () => {
  it("AC-EVAL-2 judge message order and parsed result", async () => {
    const stub = judgeStub([ok()]);
    const outcome = await judgeCase(input(stub.anthropic));

    expect(outcome).toEqual({ status: "scored", runs: [GOOD] });
    expect(judgeScores(GOOD)).toEqual({
      components: 4,
      tokens: 3,
      accessibility: 5,
      patternMatch: 4,
      requirements: 2,
    });

    const [request] = stub.requests;
    expect(request).toMatchObject({
      model: "claude-judge-test",
      max_tokens: 4000,
      thinking: { type: "adaptive" },
      output_config: { effort: "high" },
      system: "SYSTEM TEXT",
    });
    expect((request?.output_config as { format: unknown }).format).toMatchObject({
      type: "json_schema",
      schema: zodOutputFormat(JudgeResultSchema).schema,
    });
    const messages = request?.messages as Array<{ role: string; content: string }>;
    expect(messages).toHaveLength(1);
    const text = messages[0]?.content ?? "";
    const order = [
      "Request: Build a trade entry form.",
      "Requirements:\n- Symbol field\n- a review step",
      "Rubric:\nRUBRIC TEXT",
      "Recommended pattern: Trade entry\nLayout notes:\n- Two columns\nAccessibility notes:\n- Label each input",
      "Validator warnings:\n- 3:5 hardcoded-color: Hard-coded color #fff.",
      "Code:\n```tsx\nexport default function Screen()",
    ].map((part) => text.indexOf(part));
    expect(order.every((index) => index >= 0)).toBe(true);
    expect(order).toEqual([...order].sort((a, b) => a - b));
  });

  it("AC-EVAL-2 judge runs the configured number of times and returns each run", async () => {
    const second: JudgeResult = { ...GOOD, components: criterion(2, "Generic boxes.") };
    const stub = judgeStub([ok(), ok(second), ok()]);
    const outcome = await judgeCase(input(stub.anthropic, { config: { ...config, runs: 3 } }));

    expect(outcome).toEqual({ status: "scored", runs: [GOOD, second, GOOD] });
    expect(stub.requests).toHaveLength(3);
  });

  it("AC-EVAL-2 judge message lists 'none' and 'None.' when there is no pattern and no warning", () => {
    const text = judgeMessage(
      input(judgeStub([]).anthropic, { pattern: undefined, warnings: [], requirements: [] }),
    );
    expect(text).toContain("Recommended pattern: none\n");
    expect(text).toContain("Validator warnings:\nNone.");
  });
});

describe("AC-EVAL-2 an unusable judge run is retried once, then the case is inconclusive", () => {
  it("AC-EVAL-2 an unusable judge run is retried once, then the case is inconclusive", async () => {
    const refusal: Reply = { stop_reason: "refusal", parsed_output: null };
    const stub = judgeStub([refusal, refusal]);
    expect(await judgeCase(input(stub.anthropic))).toEqual({ status: "inconclusive" });
    expect(stub.requests).toHaveLength(2);
  });

  it("AC-EVAL-2 a refusal is retried and a usable retry is kept", async () => {
    const stub = judgeStub([{ stop_reason: "refusal", parsed_output: null }, ok()]);
    expect(await judgeCase(input(stub.anthropic))).toEqual({ status: "scored", runs: [GOOD] });
    expect(stub.requests).toHaveLength(2);
  });

  it("AC-EVAL-2 a cut-off reply is retried and a usable retry is kept", async () => {
    const stub = judgeStub([{ stop_reason: "max_tokens", parsed_output: null }, ok()]);
    expect(await judgeCase(input(stub.anthropic))).toEqual({ status: "scored", runs: [GOOD] });
    expect(stub.requests).toHaveLength(2);
  });

  it("AC-EVAL-2 a cut-off that the SDK throws on is retried, then inconclusive", async () => {
    const stub = judgeStub([new Error("max_tokens reached"), new Error("max_tokens reached")]);
    expect(await judgeCase(input(stub.anthropic))).toEqual({ status: "inconclusive" });
    expect(stub.requests).toHaveLength(2);
  });

  it("AC-EVAL-2 a schema mismatch is retried, then inconclusive", async () => {
    const mismatch = { stop_reason: "end_turn", parsed_output: { components: criterion(9, "too high") } };
    const stub = judgeStub([mismatch, mismatch]);
    expect(await judgeCase(input(stub.anthropic))).toEqual({ status: "inconclusive" });
    expect(stub.requests).toHaveLength(2);
  });

  it("AC-EVAL-2 one unusable run makes the whole case inconclusive", async () => {
    const refusal: Reply = { stop_reason: "refusal", parsed_output: null };
    const stub = judgeStub([ok(), refusal, refusal]);
    const outcome = await judgeCase(input(stub.anthropic, { config: { ...config, runs: 3 } }));
    expect(outcome).toEqual({ status: "inconclusive" });
    expect(stub.requests).toHaveLength(3);
  });
});
