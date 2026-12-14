import { z } from "zod";
import type { DataSet } from "../data/load.js";
import { validate } from "../validate/index.js";
import { ValidationResult } from "../validate/issues.js";

const MAX_BYTES = 20480;

// specs/01 §8 input. The trim is only for the min_length check; the code is used as sent.
const Input = z.strictObject({
  code: z
    .string()
    .superRefine((code, ctx) => {
      if (code.trim().length === 0) {
        ctx.addIssue({ code: "too_small", origin: "string", minimum: 1, input: code });
        return;
      }
      const bytes = Buffer.byteLength(code, "utf8");
      if (bytes > MAX_BYTES) {
        ctx.addIssue({ code: "custom", params: { rule: "max_bytes", limit: MAX_BYTES, bytes } });
      }
    })
    .meta({ description: "TSX source: a whole file or a JSX fragment with one root element." }),
});

// specs/01 §8 output, from FR-012.
const Output = ValidationResult;

export const validateCode = {
  name: "validate_code",
  title: "Validate MUI code",
  description:
    "Check a React TSX snippet that uses Material UI. Reports unknown components and props, prop values outside the allowed set, hard-coded colors and pixel spacing that should be theme tokens, and missing accessible names, each with line, column and a suggested fix. valid is false when any issue has severity error. Run it on your code before you finish.",
  input: Input,
  output: Output,
  handler: (input: z.output<typeof Input>, ctx: { data: DataSet }) => validate(input.code, ctx.data),
};
