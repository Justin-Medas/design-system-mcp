# FR-013: Validator parser, AST walker and style-value traversal

## Track
A

## Goal
Add the AST utilities every `validate_code` rule is written against: parsing with the parse-error issue, a single-pass walker with an ancestor stack, and a traversal of `sx` and `style` values.

## Spec references
- specs/06 §1, §2 (steps 1 and 3), §3, §8.1 item 1, §9.2
- specs/04 §2

## Scope
Create:
- `src/validate/parse.ts`: parse as specs/06 §3 says; return the AST, or the single `parse-error` issue (Babel's line, column + 1, message without the trailing ` (line:column)`; line 1, column 1 without a `loc`). It never throws.
- `src/validate/walk.ts`: one walk over `VISITOR_KEYS` from `@babel/types` (no `@babel/traverse`); visitors keyed by node type; each visitor gets the node and the ancestor stack.
- `src/validate/style.ts`: given the value of an `sx` or `style` attribute, visits every object property inside the places of specs/06 §8.1 item 1 (an object; an array of objects; an arrow function whose body is or returns an object; nested objects and arrays; both branches of conditional and logical expressions), giving its key (identifier or string) and value node; plus a helper for the "literal string" of specs/06 §1.

Out of scope:
- Bindings and the `validate()` pipeline (FR-040); the rules (FR-041 to FR-045).

## Acceptance criteria
- **FR-013-1**: `parse` returns an AST for a TSX module and for a bare JSX expression (`<Button>Go</Button>`); for `tests/fixtures/code/parse-error.tsx`, for two sibling root elements and for an unclosed tag it returns one `parse-error` issue with the specs/06 §3 position and message; a fast-check property (500 runs over arbitrary strings) shows it never throws.
- **FR-013-2**: The walker visits every node reachable through `VISITOR_KEYS` exactly once, runs every visitor registered for a node's type, and passes the ancestors from the root down.
- **FR-013-3**: The style traversal visits the properties of `sx={{ ... }}`, `sx={[{ ... }, { ... }]}`, `sx={(t) => ({ ... })}`, `sx={(t) => { return { ... }; }}`, nested selector objects (`'&:hover': { ... }`), responsive objects (`{ xs: ..., md: ... }`) and both branches of `c ? { ... } : { ... }` and `c && { ... }`, and visits nothing for identifiers, member expressions or calls.
- **FR-013-4**: The literal-string helper returns the text of `"x"`, `{'x'}` and `` {`x`} ``, and nothing for `` {`${a}`} ``, identifiers and numbers.

## Tests
- `tests/unit/validate/parse.test.ts`: `FR-013-1 parse returns an AST or one parse-error issue and never throws`
- `tests/unit/validate/walk.test.ts`: `FR-013-2 walker visits each node once with ancestors`
- `tests/unit/validate/style.test.ts`: `FR-013-3 style traversal covers every specs/06 §8.1 form`, `FR-013-4 literal string helper`

## Depends on
FR-012

## Review
agent

## Visual changes
none

## Size
~230 changed lines.
