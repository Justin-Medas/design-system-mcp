import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import {
  errorResult,
  internalError,
  internalErrorMessage,
  invalidInputFromZod,
  successResult,
  ToolError,
} from '../../src/errors.js';

const sample = z.strictObject({
  label: z.string().trim().min(1).max(5),
  count: z.number().int().min(1).max(9),
  kind: z.enum(['alpha', 'beta']),
  child: z.object({ x: z.string() }),
  code: z.string().refine((v) => v.startsWith('a'), { message: 'must start with a' }),
});

const valid = { label: 'ok', count: 3, kind: 'alpha', child: { x: 'y' }, code: 'a' };

function mapError(args: unknown, schema: z.ZodObject<z.ZodRawShape> = sample) {
  const result = schema.safeParse(args);
  if (result.success) {
    throw new Error('expected the sample input to be invalid');
  }
  const error = invalidInputFromZod(result.error, args, schema);
  return { code: error.code, message: error.message, field: error.field, rule: error.rule };
}

describe('FR-015 tool results', () => {
  it('FR-015-1 success result shape', () => {
    const result = successResult({ a: 1, b: ['x'] });
    expect(result).toEqual({
      structuredContent: { a: 1, b: ['x'] },
      content: [{ type: 'text', text: '{"a":1,"b":["x"]}' }],
    });
    expect(result).not.toHaveProperty('isError');
  });

  it('FR-015-2 error result shape per code', () => {
    const invalid = errorResult(
      new ToolError('INVALID_INPUT', 'm', { field: 'category', rule: 'enum', suggestions: ['x'] }),
    );
    expect(invalid).toEqual({
      isError: true,
      content: [
        {
          type: 'text',
          text: '{"error":{"code":"INVALID_INPUT","message":"m","field":"category","rule":"enum"}}',
        },
      ],
    });
    expect(invalid).not.toHaveProperty('structuredContent');

    const notFound = errorResult(
      new ToolError('NOT_FOUND', 'nf', { field: 'name', suggestions: ['a', 'b'], rule: 'enum' }),
    );
    expect(notFound.content[0]?.text).toBe(
      '{"error":{"code":"NOT_FOUND","message":"nf","field":"name","suggestions":["a","b"]}}',
    );

    const noMatch = errorResult(
      new ToolError('NO_MATCH', 'nm', { field: 'name', rule: 'enum', suggestions: ['a'] }),
    );
    expect(noMatch.content[0]?.text).toBe(
      '{"error":{"code":"NO_MATCH","message":"nm","suggestions":["a"]}}',
    );

    const noSuggestionsNoMatch = errorResult(new ToolError('NO_MATCH', 'nm'));
    expect(noSuggestionsNoMatch.content[0]?.text).toBe(
      '{"error":{"code":"NO_MATCH","message":"nm","suggestions":[]}}',
    );

    const noSuggestionsNotFound = errorResult(new ToolError('NOT_FOUND', 'm', { field: 'name' }));
    expect(noSuggestionsNotFound.content[0]?.text).toBe(
      '{"error":{"code":"NOT_FOUND","message":"m","field":"name","suggestions":[]}}',
    );

    const many = errorResult(
      new ToolError('NO_MATCH', 'nm', {
        suggestions: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'],
      }),
    );
    expect(many.content[0]?.text).toBe(
      '{"error":{"code":"NO_MATCH","message":"nm","suggestions":["1","2","3","4","5","6","7","8","9","10"]}}',
    );

    const internal = errorResult(new ToolError('INTERNAL', 'boom', { field: 'x', rule: 'type' }));
    expect(internal.content[0]?.text).toBe('{"error":{"code":"INTERNAL","message":"boom"}}');
    expect(internal.isError).toBe(true);
    expect(internal).not.toHaveProperty('structuredContent');
  });

  it('FR-015-4 internal error message', () => {
    expect(internalErrorMessage('get_tokens')).toBe(
      'Internal error in get_tokens. The server is still running; try again or report this.',
    );
    const error = internalError('validate_code');
    expect(error.code).toBe('INTERNAL');
    expect(error.message).toBe(
      'Internal error in validate_code. The server is still running; try again or report this.',
    );
  });
});

describe('FR-015-3 input error mapping', () => {
  it('FR-015-3 required maps to its rule and message', () => {
    expect(mapError({ count: 3, kind: 'alpha', child: { x: 'y' }, code: 'a' })).toEqual({
      code: 'INVALID_INPUT',
      message: "'label' is required.",
      field: 'label',
      rule: 'required',
    });
  });

  it('FR-015-3 type maps to its rule and message', () => {
    expect(mapError({ ...valid, label: 5 })).toEqual({
      code: 'INVALID_INPUT',
      message: "'label' must be a string.",
      field: 'label',
      rule: 'type',
    });
  });

  it('FR-015-3 number type maps to its rule and message', () => {
    expect(mapError({ ...valid, count: 'a' })).toEqual({
      code: 'INVALID_INPUT',
      message: "'count' must be a number.",
      field: 'count',
      rule: 'type',
    });
  });

  it('FR-015-3 object type maps to its rule and message', () => {
    expect(mapError({ ...valid, child: 'x' })).toEqual({
      code: 'INVALID_INPUT',
      message: "'child' must be an object.",
      field: 'child',
      rule: 'type',
    });
  });

  it('FR-015-3 integer maps to its rule and message', () => {
    expect(mapError({ ...valid, count: 1.5 })).toEqual({
      code: 'INVALID_INPUT',
      message: "'count' must be an integer.",
      field: 'count',
      rule: 'integer',
    });
  });

  it('FR-015-3 min_length maps to its rule and message', () => {
    expect(mapError({ ...valid, label: '   ' })).toEqual({
      code: 'INVALID_INPUT',
      message: "'label' must be at least 1 characters.",
      field: 'label',
      rule: 'min_length',
    });
  });

  it('FR-015-3 max_length maps to its rule and message', () => {
    expect(mapError({ ...valid, label: 'abcdef' })).toEqual({
      code: 'INVALID_INPUT',
      message: "'label' must be at most 5 characters.",
      field: 'label',
      rule: 'max_length',
    });
  });

  it('FR-015-3 min maps to its rule and message', () => {
    expect(mapError({ ...valid, count: 0 })).toEqual({
      code: 'INVALID_INPUT',
      message: "'count' must be at least 1.",
      field: 'count',
      rule: 'min',
    });
  });

  it('FR-015-3 max maps to its rule and message', () => {
    expect(mapError({ ...valid, count: 10 })).toEqual({
      code: 'INVALID_INPUT',
      message: "'count' must be at most 9.",
      field: 'count',
      rule: 'max',
    });
  });

  it('FR-015-3 enum maps to its rule and message', () => {
    expect(mapError({ ...valid, kind: 'gamma' })).toEqual({
      code: 'INVALID_INPUT',
      message: "'kind' must be one of: alpha, beta.",
      field: 'kind',
      rule: 'enum',
    });
  });

  it('FR-015-3 unknown_field maps to its rule and message', () => {
    expect(mapError({ ...valid, zz: 1 })).toEqual({
      code: 'INVALID_INPUT',
      message: "Unknown field 'zz'. Allowed fields: label, count, kind, child, code.",
      field: 'zz',
      rule: 'unknown_field',
    });
  });

  it('FR-015-3 max_bytes maps to its rule and message', () => {
    const byteSchema = z.strictObject({
      code: z.string().superRefine((value, ctx) => {
        const bytes = new TextEncoder().encode(value).length;
        if (bytes > 20480) {
          ctx.addIssue({
            code: 'custom',
            message: 'too large',
            params: { rule: 'max_bytes', limit: 20480, bytes },
          });
        }
      }),
    });
    const args = { code: 'x'.repeat(20481) };
    const result = byteSchema.safeParse(args);
    expect(result.success).toBe(false);
    if (result.success) return;
    const error = invalidInputFromZod(result.error, args, byteSchema);
    expect({ code: error.code, message: error.message, field: error.field, rule: error.rule }).toEqual({
      code: 'INVALID_INPUT',
      message: "'code' must be at most 20480 bytes (UTF-8); got 20481.",
      field: 'code',
      rule: 'max_bytes',
    });
  });

  it('FR-015-3 invalid maps to its rule and message', () => {
    expect(mapError({ ...valid, code: 'b' })).toEqual({
      code: 'INVALID_INPUT',
      message: "'code' is invalid: must start with a.",
      field: 'code',
      rule: 'invalid',
    });
  });

  it('FR-015-3 (root) maps non-object arguments to its rule and message', () => {
    expect(mapError('text')).toEqual({
      code: 'INVALID_INPUT',
      message: "'(root)' must be an object.",
      field: '(root)',
      rule: 'type',
    });
  });
});
