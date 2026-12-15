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
- `example-app/src/api.ts`: add `dayChange: number` to `Holding` (specs/10 §3, OQ-15).
- `example-app/src/mocks/data.ts`: each holding's `dayChange`, the names `Globex Bond Fund` (GLBX) and `Nova Realty Trust` (NOVA), and the allocation by asset class, all as in specs/10 §3.
- `example-app/tests/api.spec.ts`: in `AC-APP-6 GET /api/portfolio returns the portfolio`, remove the check that the allocation labels equal the holding symbols, which no longer holds (the FR-054-4 test checks the new allocation), and keep its other checks; add the FR-054-4 test.

Out of scope:
- Other screens and baselines (FR-055); chart libraries (specs/09 §2.5).

## Acceptance criteria
- Extends **AC-APP-1** (owned by FR-047): the app still builds and typechecks.
- **FR-054-1**: Three summary cards labeled Total value, Day change and Total gain show values from `GET /api/portfolio`, formatted as currency; gains and losses show a sign (`+` for a gain, `-` for a loss, for example `+$215.40`) and an ArrowUpward or ArrowDownward icon with `aria-hidden`, not only color.
- **FR-054-2**: A holdings table has the columns Symbol, Name, Shares, Price, Value and Day change, and one row for each of the six fictional tickers; Day change shows the holding's `dayChange` as signed currency (for example `+$84.40`, `-$10.00`).
- **FR-054-3**: An allocation card has one LinearProgress per asset class (Stocks, Bonds, Real estate), each with an accessible name, an `aria-valuetext` such as `Stocks 76%` and a visible percentage; no console errors occur.
- **FR-054-4**: `GET /api/portfolio` returns the holdings data of specs/10 §3: each holding's `dayChange` as in its table (they add up to the portfolio's `dayChange`), the names `Globex Bond Fund` and `Nova Realty Trust`, and `allocation` equal to `Stocks` 0.76, `Bonds` 0.12, `Real estate` 0.12 in that order.

## Tests
- `example-app/tests/dashboard.spec.ts`: `FR-054-1 summary cards with signed values`, `FR-054-2 holdings table`, `FR-054-3 labeled allocation bars`
- `example-app/tests/api.spec.ts`: `FR-054-4 holdings day change and allocation by asset class`

## Depends on
FR-048, FR-049

## Review
agent

## Visual changes
none

## Size
~270 changed lines.
