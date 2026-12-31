import type Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import type { JudgeScores } from "./score.js";

// specs/03 §3.5: the judge scores one screen on the five rubric criteria, run `runs` times.

const CriterionResult = z.object({
  score: z.number().int().min(1).max(5),
  reason: z.string(),
});

export const JudgeResult = z.object({
  components: CriterionResult,
  tokens: CriterionResult,
  accessibility: CriterionResult,
  patternMatch: CriterionResult,
  requirements: CriterionResult,
});
export type JudgeResult = z.infer<typeof JudgeResult>;

export interface JudgeConfig {
  model: string;
  effort: string;
  runs: number;
  maxTokens: number;
}

export interface PatternNote {
  name: string;
  layoutNotes: string[];
  a11yNotes: string[];
}

export interface JudgeInput {
  prompt: string;
  requirements: string[];
  rubric: string;
  // The top pattern from recommend_pattern for the case prompt, or undefined when none matched.
  pattern: PatternNote | undefined;
  // Validator warnings, one formatted line each (may be empty).
  warnings: string[];
  code: string;
  systemPrompt: string;
  config: JudgeConfig;
  anthropic: Pick<Anthropic, "messages">;
}

export type JudgeOutcome =
  | { status: "scored"; runs: JudgeResult[] }
  | { status: "inconclusive" };

// The user message, with its five parts in the specs/03 §3.5 order.
export function judgeMessage(input: JudgeInput): string {
  const requirements = input.requirements.map((r) => `- ${r}`).join("\n");
  const pattern =
    input.pattern === undefined
      ? "Recommended pattern: none"
      : [
          `Recommended pattern: ${input.pattern.name}`,
          "Layout notes:",
          ...input.pattern.layoutNotes.map((n) => `- ${n}`),
          "Accessibility notes:",
          ...input.pattern.a11yNotes.map((n) => `- ${n}`),
        ].join("\n");
  const warnings =
    input.warnings.length === 0
      ? "None."
      : input.warnings.map((w) => `- ${w}`).join("\n");
  return [
    `Request: ${input.prompt}`,
    `Requirements:\n${requirements}`,
    `Rubric:\n${input.rubric}`,
    pattern,
    `Validator warnings:\n${warnings}`,
    `Code:\n\`\`\`tsx\n${input.code}\n\`\`\``,
  ].join("\n\n");
}

// One judge call. Refusals, cut-off replies and replies that do not match JudgeResult
// (the SDK throws on the last two) are unusable and return undefined.
async function attempt(input: JudgeInput): Promise<JudgeResult | undefined> {
  try {
    const message = await input.anthropic.messages.parse({
      model: input.config.model,
      max_tokens: input.config.maxTokens,
      thinking: { type: "adaptive" },
      output_config: {
        effort: input.config.effort as Anthropic.OutputConfig["effort"],
        format: zodOutputFormat(JudgeResult),
      },
      system: input.systemPrompt,
      messages: [{ role: "user", content: judgeMessage(input) }],
    });
    if (message.stop_reason === "refusal" || message.stop_reason === "max_tokens") {
      return undefined;
    }
    const parsed = JudgeResult.safeParse(message.parsed_output);
    return parsed.success ? parsed.data : undefined;
  } catch {
    return undefined;
  }
}

// One independent judge run; an unusable run is retried once.
async function judgeRun(input: JudgeInput): Promise<JudgeResult | undefined> {
  return (await attempt(input)) ?? (await attempt(input));
}

/** Runs the judge `config.runs` times. Any run with no usable result makes the case inconclusive. */
export async function judgeCase(input: JudgeInput): Promise<JudgeOutcome> {
  const runs: JudgeResult[] = [];
  for (let i = 0; i < input.config.runs; i++) {
    const result = await judgeRun(input);
    if (result === undefined) return { status: "inconclusive" };
    runs.push(result);
  }
  return { status: "scored", runs };
}

export function judgeScores(result: JudgeResult): JudgeScores {
  return {
    components: result.components.score,
    tokens: result.tokens.score,
    accessibility: result.accessibility.score,
    patternMatch: result.patternMatch.score,
    requirements: result.requirements.score,
  };
}
