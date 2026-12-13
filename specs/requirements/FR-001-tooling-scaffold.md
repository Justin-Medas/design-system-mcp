# FR-001: Package, TypeScript, lint and test tooling

## Track
A

## Goal
Create the npm package, TypeScript configs, ESLint config and Vitest projects so every later task can build, lint, typecheck and test.

## Spec references
- specs/04 §1, §2, §3, §9
- specs/11 §1, §2
- specs/README.md "Pinned versions"
- specs/12 §3 (OQ-3)

## Scope
Create:
- `package.json` with the fields of specs/04 §3. Leave out `"workspaces"` for now; FR-047 adds it (specs/11 §1).
- Dependencies pinned to exact versions (no `^` or `~`) from "Pinned versions": runtime `@modelcontextprotocol/sdk`, `zod`, `@babel/parser`, `@babel/types`; dev `typescript`, `@mui/material`, `@mui/icons-material`, `@emotion/react`, `@emotion/styled`, `react`, `react-dom`, `@types/react`, `@types/react-dom`, `@types/node`, `vitest`, `@stryker-mutator/core`, `@stryker-mutator/vitest-runner`, `eslint`, `typescript-eslint`, `tsx`, `fast-check`. Resolve each "latest" entry once and pin that exact version. `@anthropic-ai/sdk` is added by FR-061; example-app dependencies by FR-047.
- Scripts with the exact commands of specs/11 §1: `build`, `lint`, `test`, `test:unit`, `test:contract`, `test:data`, `test:evals`. `typecheck` is `tsc -p tsconfig.json --noEmit` until FR-047 adds the workspace part (specs/11 §1).
- `package-lock.json`, `tsconfig.json`, `tsconfig.build.json` (specs/04 §3), `.nvmrc` (`26`), `LICENSE` (MIT, the OQ-3 default).
- `eslint.config.js`: the rules of specs/11 §2, and specs/04 §2 rules 1, 3 and 4 enforced with `no-restricted-imports` overrides per folder, plus `no-console` everywhere under `src/` except `src/logger.ts`.
- `vitest.config.ts`: the four projects of specs/04 §9 and `passWithNoTests: true`.
- `src/version.ts` exporting `SERVER_NAME` and `SERVER_VERSION` (read from `package.json`), so the build has an input.

Out of scope:
- Stryker config, `STRYKER=1` handling and the mutation script (FR-002).
- Logger and config (FR-003).
- Every other npm script: each is added, exactly as specs/11 §1 lists it, by the task that creates its target.
- `.gitignore` already matches specs/11 §2; change it only if an entry is missing.

## Acceptance criteria
- **FR-001-1**: ESLint reports `no-console` for `console.log` in a file under `src/`, and does not report it in `src/logger.ts`.
- **FR-001-2**: ESLint reports `no-restricted-imports` for each boundary of specs/04 §2: `node:fs` or the MCP SDK imported from `src/validate/` or `src/search/`; a file in `src/tools/` importing a `src/` module outside `src/data`, `src/search`, `src/validate` and `src/errors` (for example `../server.js`); any `src/` file importing from `tests/`, `scripts/`, `evals/`, `example-app/`, `@mui/*`, `typescript` or `@anthropic-ai/sdk`. An allowed import (for example `../data/load.js` from `src/tools/`) is not reported.
- **FR-001-3**: `vitest.config.ts` defines exactly the projects `unit`, `contract`, `data` and `evals` over the folders of specs/04 §9, with `passWithNoTests: true`.
- **FR-001-4**: `package.json` has the fields of specs/04 §3 (except `workspaces`), every dependency pinned to an exact version, and the scripts listed above with the commands of specs/11 §1.
- **FR-001-5**: `SERVER_NAME` is `design-system-mcp` and `SERVER_VERSION` equals the `version` in `package.json`.

## Tests
- `tests/unit/tooling/eslint-config.test.ts`: `FR-001-1 no-console is reported in src but not in src/logger.ts`, `FR-001-2 module boundary imports are reported per folder`, `FR-001-2 allowed imports are not reported`
- `tests/unit/tooling/vitest-config.test.ts`: `FR-001-3 vitest defines the four projects with passWithNoTests`
- `tests/unit/tooling/package-json.test.ts`: `FR-001-4 package.json fields, exact versions and scripts`
- `tests/unit/version.test.ts`: `FR-001-5 server name and version come from package.json`

## Depends on
none

## Review
agent

## Visual changes
none

## Size
~300 changed lines, excluding `package-lock.json`.
