import type { z } from "zod";
import type { DataSet } from "./data/load.js";
import { getComponent } from "./tools/get-component.js";
import { getTokens } from "./tools/get-tokens.js";
import { listComponents } from "./tools/list-components.js";
import { recommendPattern } from "./tools/recommend-pattern.js";

// specs/04 §5.1. Tools are added here by Tracks C, D and E at their specs/01 §1 positions.
export interface ToolContext {
  data: DataSet;
}

export interface ToolDefinition<
  I extends z.ZodObject<z.ZodRawShape> = z.ZodObject<z.ZodRawShape>,
  O extends z.ZodObject<z.ZodRawShape> = z.ZodObject<z.ZodRawShape>,
> {
  name: string;
  title: string;
  description: string;
  input: I;
  output: O;
  handler(input: z.output<I>, ctx: ToolContext): z.output<O>;
}

// specs/04 §5.1: every tool carries these annotations.
export const TOOL_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
} as const;

// Positions 1, 2, 3 and 4 in specs/01 §1. The other tools are added by Tracks C and E.
export const TOOLS: ToolDefinition[] = [listComponents, getComponent, getTokens, recommendPattern];
