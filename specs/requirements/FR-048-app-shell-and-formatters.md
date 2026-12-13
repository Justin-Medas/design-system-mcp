# FR-048: App shell and formatters

## Track
F

## Goal
Add the shell shared by every screen except login, and the currency, percent and date formatters.

## Spec references
- specs/10 §1, §2
- specs/09 §3 rule 8

## Scope
Create or change:
- `example-app/src/App.tsx`: the shell of specs/10 §2 (an AppBar with "Example Bank"; Tabs for Accounts, Trade, Transactions and Dashboard, each a link to its hash, with the current route's tab selected; `Container component="main"`); the login route has no shell.
- `example-app/src/format.ts`: currency with `new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })`, percent, and dates formatted in UTC; no `Date.now()`.
- `example-app/tests/shell.spec.ts` and `tests/unit/example-app/format.test.ts` (test locations agreed in PQ-12).

Out of scope:
- Screen content (FR-050 to FR-054).

## Acceptance criteria
- Extends **AC-APP-1** (owned by FR-047): the app still builds and typechecks.
- **FR-048-1**: Every route except `#/login` shows the AppBar with "Example Bank", four Tabs linking to `#/accounts`, `#/trade`, `#/transactions` and `#/dashboard` with the current one selected, and exactly one `main` landmark; `#/login` shows none of them.
- **FR-048-2**: The currency formatter gives `$4,218.55` for 4218.55 and `-$12.50` for -12.5.
- **FR-048-3**: The date formatter shows day 30 for `2026-11-30` even when the process time zone is `America/New_York`.

## Tests
- `example-app/tests/shell.spec.ts`: `FR-048-1 shell on every route except login`
- `tests/unit/example-app/format.test.ts`: `FR-048-2 currency format`, `FR-048-3 dates are formatted in UTC`

## Depends on
FR-047

## Review
agent

## Visual changes
none

## Size
~150 changed lines.
