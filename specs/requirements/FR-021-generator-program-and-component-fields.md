# FR-021: Generator: TypeScript program, exports and component fields

## Track
B

## Goal
Build the TypeScript program over the pinned `@mui/material` and extract the exports, the MUI version, and each curated component's import line, `docsUrl` and `inheritsFrom`.

## Spec references
- specs/08 §2, §3, §4.1, §4.6, §4.8, §7
- specs/05 §1, §1.1

## Scope
Create:
- `scripts/snapshot/program.ts`: the entry file `.cache/snapshot-entry.ts` and the `ts.createProgram` options of specs/08 §3; the type checker; `meta.muiVersion` from `node_modules/@mui/material/package.json`; `exports` per specs/08 §4.1; for each curated name, a problem when it is not exported or `<Name>Props` is not exported from `@mui/material/<Name>` (message text: specs/08 §2); `import`, `docsUrl` and `inheritsFrom` per specs/08 §4.6; the curated fields copied per specs/08 §4.8. It exposes the checker and each `__Props_<Name>` type for FR-022.
- `tests/data/generator/program.test.ts` (data project: it builds a TypeScript program over MUI).
- If MUI 9.6.0 lacks one of the 68 curated names of specs/08 §2 or its Props type, stop and report it (the orchestrator records it under Open Questions); do not drop or rename it.

Out of scope:
- Props, DOM attribute sets and slots (FR-022); tokens (FR-023); the command line (FR-020).

## Acceptance criteria
- **FR-021-1**: `exports` holds every export name of `@mui/material` except `default`, sorted by code point and unique, including `Button`, `ButtonProps` and `createTheme`.
- **FR-021-2**: For Button, `import` is `import Button from '@mui/material/Button';`, `inheritsFrom` is `ButtonBase`, and `docsUrl` is the first URL after `Demos:` in its JSDoc; for Box, which has no "inherits" line, `inheritsFrom` is `null`.
- **FR-021-3**: A curated name that `@mui/material` does not export, or whose `<Name>Props` is missing, is reported as a problem naming the curation file and the name (exact text: specs/08 §2).
- **FR-021-4**: `meta.muiVersion` equals the installed version, and `category`, `summary`, `keywords`, `a11yNotes` and `examples` are copied from curation unchanged.

## Tests
- `tests/data/generator/program.test.ts`: `FR-021-1 exports list`, `FR-021-2 import, docsUrl and inheritsFrom`, `FR-021-3 uncurated or missing names are reported`, `FR-021-4 version and curated fields`

## Depends on
FR-005, FR-018

## Review
agent

## Visual changes
none

## Size
~240 changed lines.
