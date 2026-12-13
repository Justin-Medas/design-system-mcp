import { z } from "zod";
import type { DataSet } from "../data/load.js";
import { Mode, TOKEN_GROUPS, TokenGroup } from "../data/schemas.js";

// specs/01 §6 input.
const Input = z.strictObject({
  group: TokenGroup.optional().meta({ description: "One token group. Omit for all groups." }),
  mode: Mode.default("light").meta({ description: "Theme mode." }),
});

// specs/01 §6 output.
const Output = z.object({
  group: z.union([TokenGroup, z.literal("all")]),
  mode: Mode,
  muiVersion: z.string(),
  tokens: z.array(
    z.object({
      group: TokenGroup,
      path: z.string(),
      value: z.union([z.string(), z.number()]),
      usage: z.string(),
    }),
  ),
});

// specs/01 §6 and specs/04 §5.1: get_tokens. Pure; reads only the loaded data. Tokens keep
// snapshot order; with no group, groups follow TokenGroup order.
export const getTokens = {
  name: "get_tokens",
  title: "Get theme tokens",
  description:
    "Get tokens from the default Material UI theme for light or dark mode: palette colors, spacing steps, typography, breakpoints, shape and shadows, each with what it is for. In sx, use token paths instead of literals, for example color: 'primary.main' or p: 2.",
  input: Input,
  output: Output,
  handler: (
    input: z.output<typeof Input>,
    ctx: { data: DataSet },
  ): z.output<typeof Output> => {
    const modeTokens = ctx.data.tokens.modes[input.mode];
    const groups = input.group === undefined ? TOKEN_GROUPS : [input.group];
    const tokens = groups.flatMap((group) =>
      modeTokens[group].map((token) => ({
        group,
        path: token.path,
        value: token.value,
        usage: token.usage,
      })),
    );
    return {
      group: input.group ?? "all",
      mode: input.mode,
      muiVersion: ctx.data.tokens.meta.muiVersion,
      tokens,
    };
  },
};
