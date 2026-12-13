# FR-054: Dashboard screen

## Track
F

## Goal
Build `DashboardScreen` following the `dashboard` pattern of specs/09 §2.5, using `GET /api/portfolio`.

## Spec references
- specs/10 §2, §3, §4
- specs/09 §2.5

## Scope
Create or change:
- `example-app/src/screens/DashboardScreen.tsx`: replaces the placeholder with the layout, components and accessibility of specs/09 §2.5, inside the shell of FR-048. It leaves out the pattern example's own AppBar and `Container component="main"`, because the shell provides them (specs/10 §2).
- `example-app/tests/dashboard.spec.ts` (test location agreed in PQ-12).

Out of scope:
- Other screens and baselines (FR-055); chart libraries (specs/09 §2.5).

## Acceptance criteria
- Extends **AC-APP-1** (owned by FR-047): the app still builds and typechecks.
- **FR-054-1**: Three summary cards labeled Total value, Day change and Total gain show values from `GET /api/portfolio`, formatted as currency; gains and losses show a sign and an arrow icon with `aria-hidden`, not only color.
- **FR-054-2**: A holdings table has the columns Symbol, Name, Shares, Price, Value and Day change, and one row for each of the six fictional tickers.
- **FR-054-3**: An allocation card has one LinearProgress per asset class, each with an accessible name, an `aria-valuetext` such as `Stocks 62%` and a visible percentage; no console errors occur.

## Tests
- `example-app/tests/dashboard.spec.ts`: `FR-054-1 summary cards with signed values`, `FR-054-2 holdings table`, `FR-054-3 labeled allocation bars`

## Depends on
FR-048, FR-049

## Review
agent

## Visual changes
none

## Size
~240 changed lines.
