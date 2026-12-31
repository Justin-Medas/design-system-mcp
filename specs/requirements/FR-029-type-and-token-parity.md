# FR-029: Type parity and token parity

## Track
B

## Goal
Prove that the committed snapshot matches MUI's types and default theme.

## Spec references
- specs/02 §1.3 (AC-GEN-2, AC-GEN-3)
- specs/08 §4.4, §5, §8
- specs/04 §9

## Scope
Create:
- `tests/data/type-parity.test.ts`: generates the AC-GEN-2 file for Button, TextField, Select, Table, Card, Dialog and AppBar from `data/components.json`, and the control file with a made-up prop name, and typechecks both with the sandbox helper (FR-006).
- `tests/data/token-parity.test.ts`.
- If a parity test fails because of a generator defect, stop and report it.

Out of scope:
- Generator changes.

## Acceptance criteria
- **AC-GEN-2**: Type parity for Button, TextField, Select, Table, Card, Dialog, AppBar: a generated TSX file that, for every snapshot prop `p` of `C`, declares `type _ = CProps['p']`; for every value `v` in `p.values` declares `const _: NonNullable<CProps['p']> = 'v'`; and for every prop with `values` asserts `Exclude<NonNullable<CProps['p']>, <values union>>` is `never`, with `| false` added to the values union only when the snapshot `type` of `p` has a `false` member (specs/08 §4.4), typechecks with zero errors. A control file using a made-up prop name must fail.
- **AC-GEN-3**: Every palette token in both modes equals the value at the same path in `createTheme()` or `createTheme({ palette: { mode: 'dark' } })`; every `spacing(n)` equals `theme.spacing(n)`; every shadow equals `theme.shadows[i]`.

## Tests
- `tests/data/type-parity.test.ts`: `AC-GEN-2 snapshot props and values typecheck against MUI's Props types`, `AC-GEN-2 the control file with a made-up prop fails`
- `tests/data/token-parity.test.ts`: `AC-GEN-3 palette tokens equal createTheme in both modes`, `AC-GEN-3 spacing tokens equal theme.spacing(n)`, `AC-GEN-3 shadow tokens equal theme.shadows[i]`

## Depends on
FR-028

## Review
agent

## Visual changes
none

## Size
~180 changed lines.
