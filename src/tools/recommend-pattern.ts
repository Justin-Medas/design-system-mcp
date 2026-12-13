import { z } from "zod";
import type { DataSet } from "../data/load.js";
import { ToolError } from "../errors.js";
import { scorePatterns } from "../search/pattern-score.js";

// specs/01 §7 input. `need` is trimmed before the length checks.
const Input = z.strictObject({
  need: z
    .string()
    .trim()
    .min(3)
    .max(500)
    .meta({ description: "What the screen or section should do, in plain words." }),
  limit: z
    .int()
    .min(1)
    .max(5)
    .default(3)
    .meta({ description: "Maximum number of patterns to return." }),
});

const PatternResult = z.object({
  id: z.string(),
  name: z.string(),
  summary: z.string(),
  status: z.enum(["draft", "approved"]),
  score: z.number(),
  matchReason: z.string(),
  components: z.array(z.string()),
  layoutNotes: z.array(z.string()),
  a11yNotes: z.array(z.string()),
  exampleCode: z.string(),
});

const Output = z.object({
  need: z.string(),
  patterns: z.array(PatternResult),
});

function codePointCompare(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

// specs/01 §7 and specs/07 §4.5.
export const recommendPattern = {
  name: "recommend_pattern",
  title: "Recommend screen pattern",
  description:
    "Recommend screen patterns for a described need, such as 'trade entry form' or 'sign in screen'. Returns ranked patterns with the components to use, layout and accessibility notes, and example code to adapt. Patterns cover financial screens: login, account overview, trade entry, transaction history and dashboard.",
  input: Input,
  output: Output,
  handler: (input: z.output<typeof Input>, ctx: { data: DataSet }): z.output<typeof Output> => {
    const ranked = scorePatterns(input.need, ctx.data.indexes.patternTerms);
    if (ranked.length === 0) {
      const ids = ctx.data.patterns.map((pattern) => pattern.id).sort(codePointCompare);
      if (ids.length === 0) {
        throw new ToolError("NO_MATCH", "No patterns are available.", { suggestions: [] });
      }
      throw new ToolError(
        "NO_MATCH",
        `No pattern matches '${input.need}'. Available patterns: ${ids.join(", ")}.`,
        { suggestions: ids },
      );
    }

    const byId = new Map(ctx.data.patterns.map((pattern) => [pattern.id, pattern] as const));
    const patterns = ranked.slice(0, input.limit).flatMap((score) => {
      const pattern = byId.get(score.pattern);
      if (pattern === undefined) {
        return [];
      }
      return [
        {
          id: pattern.id,
          name: pattern.name,
          summary: pattern.summary,
          status: pattern.status,
          score: score.score,
          matchReason: score.matchReason,
          components: [...pattern.components],
          layoutNotes: [...pattern.layoutNotes],
          a11yNotes: [...pattern.a11yNotes],
          exampleCode: pattern.exampleCode,
        },
      ];
    });
    return { need: input.need, patterns };
  },
};
