# FR-055: Visual and accessibility tests, first baselines and screen validation

## Track
F

## Goal
Add the screenshot and axe specs, create the first baselines through the baseline workflow, and check every screen file with `validate_code`.

## Spec references
- specs/10 §5, §6
- specs/02 §1.10
- specs/11 §3 (`visual` job)

## Scope
Create or change:
- `example-app/tests/visual.spec.ts`: the six screenshots of specs/10 §5, each taken after `screen-ready` is visible and `document.fonts.ready` has resolved; fails on any console error.
- `example-app/tests/a11y.spec.ts`: `@axe-core/playwright` on the five light screens; fails on any `serious` or `critical` violation and on console errors.
- `example-app/src/main.tsx`: load `@fontsource/roboto` if it is not loaded yet.
- `tests/data/example-app.test.ts`: the AC-APP-5 check, running `validate()` against `data/` on each file in `example-app/src/screens/`.
- Small fixes to screen files when AC-APP-4 or AC-APP-5 needs them.
- The PR body declares `Visual-Changes: login, accounts, trade, transactions, dashboard, dashboard-dark`. Baselines are written only by the update-baselines workflow (specs/10 §6; the orchestrator adds the `update-baselines` label before it waits on CI); never add or edit files under `example-app/tests/__screenshots__/`.

Out of scope:
- Layout changes beyond those fixes.

## Acceptance criteria
- **AC-APP-2**: Each route renders `screen-ready` with mock data and logs no console errors.
- **AC-APP-3**: The six screenshots of `10` §5 match their baselines in the Playwright image.
- **AC-APP-4**: axe finds no `serious` or `critical` violations on the five light screens.
- **AC-APP-5**: Each screen file in `example-app/src/screens/` gives zero `validate_code` issues.

## Tests
- `example-app/tests/visual.spec.ts`: `AC-APP-2 <route> renders screen-ready with mock data and no console errors` (one `it` per route), `AC-APP-3 <name> matches its baseline` (one per screenshot)
- `example-app/tests/a11y.spec.ts`: `AC-APP-4 <screen> has no serious or critical axe violations` (one per light screen)
- `tests/data/example-app.test.ts`: `AC-APP-5 <screen file> has zero validate_code issues` (one per screen file)

## Depends on
FR-018, FR-019, FR-028, FR-041, FR-042, FR-043, FR-044, FR-045, FR-050, FR-051, FR-052, FR-053, FR-054

## Review
agent

## Visual changes
login, accounts, trade, transactions, dashboard, dashboard-dark (the first baselines)

## Size
~200 changed lines, excluding the screenshot files the workflow writes.
