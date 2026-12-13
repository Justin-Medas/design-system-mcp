# FR-026: Curation: feedback and surfaces components

## Track
B

## Goal
Write the curation entries for the 10 `feedback` and 7 `surfaces` components of specs/08 §2.

## Spec references
- specs/08 §2, §6
- specs/05 §1.1, §4
- specs/06 §5 to §11 (so examples validate clean later)

## Scope
Create or change:
- `curation/components.json`: one entry for each component below, `category: "feedback"`: Alert, AlertTitle, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, LinearProgress, Skeleton, Snackbar. `category: "surfaces"`: AppBar, Card, CardActions, CardContent, CardHeader, Paper, Toolbar. Each entry has `category`, `summary`, `keywords`, `a11yNotes` and 1 to 3 `examples`, following the content rules of specs/08 §6. Create the file with `"$schema": "../schemas/curation.schema.json"` if it does not exist yet; keep the entries of other categories; keep keys in code-point order.
- Write the examples so they will pass `validate_code` (specs/06 §5 to §11: inputs labeled, IconButtons named, palette and spacing tokens instead of literals). FR-057 checks this once the validator exists.
- `tests/data/curation/feedback-surfaces.test.ts`.
- If MUI 9.6.0 does not export a listed component or its `<Name>Props`, stop and report it (specs/08 §2; the orchestrator records it under Open Questions). Do not drop or rename it.

Out of scope:
- Other categories (FR-024, FR-025 and FR-027), generator code, and `data/` (FR-028).

## Acceptance criteria
- **FR-026-1**: The entries with `category: "feedback"` are exactly the 10 feedback names above, and those with `category: "surfaces"` exactly the 7 surfaces names above.
- **FR-026-2**: Each of these entries passes the curation schema (FR-005).
- **FR-026-3**: Each of their examples passes `checkExampleModule` (FR-007) with `exportName: "Example"` and `maxLines: 40`.
- **FR-026-4**: Each of their examples typechecks in the sandbox (FR-006) with zero diagnostics, and for each name `N` a sandbox file with `import N from '@mui/material/N'` and `import type { NProps } from '@mui/material/N'` typechecks.

## Tests
- `tests/data/curation/feedback-surfaces.test.ts`: `FR-026-1 the category has exactly the specs/08 §2 components`, `FR-026-2 entries pass the curation schema`, `FR-026-3 examples follow the example module rules`, `FR-026-4 examples and component imports typecheck`

## Depends on
FR-005, FR-006, FR-007, FR-018

## Review
agent

## Visual changes
none

## Size
~260 changed lines: ~210 lines of curation JSON (each example is one JSON string of up to 40 TSX lines) and ~50 lines of tests.
