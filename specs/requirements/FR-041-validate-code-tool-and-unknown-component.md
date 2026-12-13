# FR-041: validate_code tool and unknown-component rule

## Track
E

## Goal
Add the `validate_code` tool and the `unknown-component` rule.

## Spec references
- specs/01 §1, §2, §3, §8
- specs/06 §2, §4, §5, §13
- specs/07 §3
- specs/04 §5.1, §5.3

## Scope
Create or change:
- `src/validate/rules/unknown-component.ts` per specs/06 §5, added to the rule list.
- `src/tools/validate-code.ts`: strict input (`code` required; not only whitespace, `min_length`; at most 20480 UTF-8 bytes, `max_bytes` through FR-015), the output schema from FR-012, and a handler that calls `validate`. The handler validates the code exactly as sent: trimming applies only to the `min_length` check, and `max_bytes` is measured on the code as sent (specs/01 §2).
- `src/registry.ts`: add the tool to `TOOLS` at position 5.
- `tests/unit/validate/property.test.ts`: add the unknown-component case snippets to the edit corpus.

Out of scope:
- The other rules (FR-042 to FR-045).

## Acceptance criteria
- **AC-VC-4**: Each rule's case table in `06` §13 passes: every "Reported" case yields exactly one issue of that rule, every "Not reported" case none. (This task covers `unknown-component`; FR-042 to FR-045 extend it.)
- **AC-VC-6**: A `code` of exactly 20480 UTF-8 bytes is accepted; 20481 bytes gives `INVALID_INPUT` with `rule: "max_bytes"`; whitespace-only code gives `min_length`.
- Extends **AC-SRV-6** (owned by FR-030) for `validate_code`: missing `code`; wrong type; whitespace-only `code`; 20481 bytes; an unknown field; non-object arguments.
- Extends **AC-SRV-8** and **AC-SRV-9** (owned by FR-030) for `validate_code`.
- Extends **AC-VC-7** (owned by FR-040) with the unknown-component snippets.
- **FR-041-1**: The issue is placed on the imported identifier for a named import and on the source string for a default import; the message is `'<Name>' is not exported by @mui/material.`; the fix is `Did you mean '<best>'?` from `didYouMean` over curated names first, then `exports`, and is absent when there is no suggestion; implicitly resolved names never produce this issue.
- **FR-041-2**: The tool's `name`, `title` and `description` are the exact text of specs/01 §1 and §8, and `code` has its specs/01 §8 description in `inputSchema`.
- **FR-041-3**: Code is validated as sent: code that starts with two blank lines and then `import { Foo } from '@mui/material';` reports the unknown-component issue at line 3, column 10, and the blank lines count toward `max_bytes`.

## Tests
- `tests/contract/validate-code.memory.test.ts`: `FR-041-3 code is validated as sent`
- `tests/unit/validate/rules/unknown-component.test.ts`: `AC-VC-4 unknown-component <case>` (one `it` per specs/06 §13 case), `FR-041-1 position, message and fix`
- `tests/contract/validate-code.memory.test.ts`: `AC-VC-6 byte limit and whitespace-only code`, `AC-SRV-6 validate_code <case>` (one `it` per case), `AC-SRV-8 validate_code success and error results`, `AC-SRV-9 validate_code repeated calls are byte-identical`, `FR-041-2 validate_code name, title and description`
- `tests/unit/validate/property.test.ts`: `AC-VC-7 validate never throws and its output passes the result schema` (existing; larger corpus)

## Depends on
FR-004, FR-016, FR-040

## Review
agent

## Visual changes
none

## Size
~280 changed lines.
