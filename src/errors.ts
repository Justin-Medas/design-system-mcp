import type { z } from 'zod';

export const ERROR_CODES = ['INVALID_INPUT', 'NOT_FOUND', 'NO_MATCH', 'INTERNAL'] as const;
export type ErrorCode = (typeof ERROR_CODES)[number];

export const INPUT_RULES = [
  'required',
  'type',
  'integer',
  'min_length',
  'max_length',
  'min',
  'max',
  'enum',
  'unknown_field',
  'max_bytes',
  'invalid',
] as const;
export type InputRule = (typeof INPUT_RULES)[number];

export const MAX_SUGGESTIONS = 10;

export interface ToolErrorOptions {
  field?: string;
  rule?: InputRule;
  suggestions?: string[];
}

export class ToolError extends Error {
  readonly code: ErrorCode;
  readonly field?: string;
  readonly rule?: InputRule;
  readonly suggestions?: string[];

  constructor(code: ErrorCode, message: string, options: ToolErrorOptions = {}) {
    super(message);
    this.name = 'ToolError';
    this.code = code;
    this.field = options.field;
    this.rule = options.rule;
    this.suggestions = options.suggestions;
  }
}

export interface TextContent {
  type: 'text';
  text: string;
}

export interface SuccessResult<T> {
  structuredContent: T;
  content: TextContent[];
}

export interface ErrorResult {
  isError: true;
  content: TextContent[];
}

export function successResult<T extends Record<string, unknown>>(output: T): SuccessResult<T> {
  return {
    structuredContent: output,
    content: [{ type: 'text', text: JSON.stringify(output) }],
  };
}

export function errorResult(error: ToolError): ErrorResult {
  const body: Record<string, unknown> = { code: error.code, message: error.message };
  if (error.field !== undefined && (error.code === 'INVALID_INPUT' || error.code === 'NOT_FOUND')) {
    body.field = error.field;
  }
  if (error.rule !== undefined && error.code === 'INVALID_INPUT') {
    body.rule = error.rule;
  }
  if (
    error.suggestions !== undefined &&
    (error.code === 'NOT_FOUND' || error.code === 'NO_MATCH')
  ) {
    body.suggestions = error.suggestions.slice(0, MAX_SUGGESTIONS);
  }
  return {
    isError: true,
    content: [{ type: 'text', text: JSON.stringify({ error: body }) }],
  };
}

export function internalErrorMessage(toolName: string): string {
  return `Internal error in ${toolName}. The server is still running; try again or report this.`;
}

export function internalError(toolName: string): ToolError {
  return new ToolError('INTERNAL', internalErrorMessage(toolName));
}

function valueAt(args: unknown, path: string[]): unknown {
  let current: unknown = args;
  for (const key of path) {
    if (typeof current !== 'object' || current === null) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[key];
  }
  return current;
}

/**
 * Maps the first Zod issue to an INVALID_INPUT error (specs/01 §3.2).
 * `args` is the raw input, used to tell a missing field from a wrong type.
 * `schema` is the tool's top-level strict object, used to list allowed fields.
 * A custom issue with `params: { rule: 'max_bytes', limit, bytes }` maps to `max_bytes`.
 */
export function invalidInputFromZod(
  error: z.ZodError,
  args: unknown,
  schema: z.ZodObject<z.ZodRawShape>,
): ToolError {
  const issue = error.issues[0];
  if (issue === undefined) {
    throw new RangeError('invalidInputFromZod needs at least one Zod issue');
  }
  const path = issue.path.map(String);
  const field = path.length > 0 ? path.join('.') : '(root)';
  const fail = (rule: InputRule, message: string, failField: string = field): ToolError =>
    new ToolError('INVALID_INPUT', message, { field: failField, rule });

  if (issue.code === 'unrecognized_keys') {
    const key = String(issue.keys[0]);
    const allowed = Object.keys(schema.shape).join(', ');
    return fail('unknown_field', `Unknown field '${key}'. Allowed fields: ${allowed}.`, key);
  }

  if (path.length === 0 && issue.code === 'invalid_type') {
    return fail('type', `'(root)' must be an object.`);
  }

  if (issue.code === 'invalid_type') {
    if (valueAt(args, path) === undefined) {
      return fail('required', `'${field}' is required.`);
    }
    if (issue.expected === 'object') {
      return fail('type', `'${field}' must be an object.`);
    }
    if (issue.expected === 'string' || issue.expected === 'number') {
      return fail('type', `'${field}' must be a ${issue.expected}.`);
    }
    if (issue.expected === 'int') {
      return fail('integer', `'${field}' must be an integer.`);
    }
  }

  if (issue.code === 'too_small') {
    if (issue.origin === 'string') {
      return fail('min_length', `'${field}' must be at least ${Number(issue.minimum)} characters.`);
    }
    if (issue.origin === 'number') {
      return fail('min', `'${field}' must be at least ${Number(issue.minimum)}.`);
    }
  }

  if (issue.code === 'too_big') {
    if (issue.origin === 'string') {
      return fail('max_length', `'${field}' must be at most ${Number(issue.maximum)} characters.`);
    }
    if (issue.origin === 'number') {
      return fail('max', `'${field}' must be at most ${Number(issue.maximum)}.`);
    }
  }

  if (issue.code === 'invalid_value') {
    const values = issue.values.map(String).join(', ');
    return fail('enum', `'${field}' must be one of: ${values}.`);
  }

  if (issue.code === 'custom' && issue.params?.rule === 'max_bytes') {
    const limit = Number(issue.params.limit);
    const bytes = Number(issue.params.bytes);
    return fail('max_bytes', `'${field}' must be at most ${limit} bytes (UTF-8); got ${bytes}.`);
  }

  return fail('invalid', `'${field}' is invalid: ${issue.message}.`);
}
