# FR-047: Example app workspace, theme and routing

## Track
F

## Goal
Create the `example-app` workspace with Vite, the light and dark themes, hash routing, placeholder screens and the Playwright setup.

## Spec references
- specs/10 §1, §2, §5
- specs/11 §1, §2
- specs/04 §3 (workspaces)
- specs/README.md "Pinned versions"

## Scope
Create or change:
- Root `package.json`: add `"workspaces": ["example-app"]`; add the scripts `app:dev`, `app:build`, `test:visual` and `test:visual:docker`; switch `typecheck` to the full specs/11 §1 command.
- `example-app/package.json` (private; scripts `dev`, `typecheck`, `build`, `preview` and `test:visual` exactly as specs/10 §1; exact versions of `react`, `react-dom`, `@mui/material`, `@mui/icons-material`, `@emotion/react`, `@emotion/styled`, `@fontsource/roboto`, `vite`, `@vitejs/plugin-react`, `@playwright/test`, `@axe-core/playwright`, and the TypeScript and React type packages it needs).
- `example-app/tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/App.tsx` (theme from `?theme=dark`, `CssBaseline`, route switch), `src/routes.ts` (`useHashRoute()` and the route table), `src/theme.ts` (`createAppTheme(mode)`).
- Placeholder `example-app/src/screens/*.tsx` for the five screens of specs/10 §1, each rendering its root with `data-testid="screen-ready"`; FR-050 to FR-054 replace them.
- `example-app/playwright.config.ts`, exactly as specs/10 §5.
- `example-app/tests/routing.spec.ts` and `tests/data/example-app.test.ts` (test locations agreed in PQ-12).

Out of scope:
- The shell and formatters (FR-048), the mock API (FR-049), the real screens (FR-050 to FR-054), and the visual and axe specs (FR-055).

## Acceptance criteria
- **AC-APP-1**: `npm run app:build` and the workspace typecheck succeed. (FR-048 to FR-054 extend it.)
- **FR-047-1**: `#/login`, `#/accounts`, `#/trade`, `#/transactions` and `#/dashboard` show their screens; an empty or unknown hash shows the dashboard; a `hashchange` switches screens; no console errors occur.
- **FR-047-2**: With `?theme=dark` the page uses `createTheme({ palette: { mode: 'dark' } })` (the body background is the dark `background.default`); without it, the light theme.
- **FR-047-3**: `example-app/playwright.config.ts` has the settings of specs/10 §5.

## Tests
- `tests/data/example-app.test.ts`: `AC-APP-1 app:build and the workspace typecheck succeed`, `FR-047-3 playwright config matches specs/10 §5`
- `example-app/tests/routing.spec.ts`: `FR-047-1 hash routes and fallback to dashboard`, `FR-047-2 dark theme from the query string`

## Depends on
FR-001, FR-018

## Review
agent

## Visual changes
none

## Size
~300 changed lines, excluding `package-lock.json`.
