# FR-051: Accounts screen

## Track
F

## Goal
Build `AccountsScreen` following the `account-overview` pattern of specs/09 §2.2, using `GET /api/accounts`.

## Spec references
- specs/10 §2, §3, §4
- specs/09 §2.2

## Scope
Create or change:
- `example-app/src/screens/AccountsScreen.tsx`: replaces the placeholder with the layout, components and accessibility of specs/09 §2.2; Skeletons while loading and `screen-ready` once the accounts have loaded; "View details" navigates to `#/transactions`.
- `example-app/tests/accounts.spec.ts` (test location agreed in PQ-12).

Out of scope:
- Other screens and baselines (FR-055).

## Acceptance criteria
- Extends **AC-APP-1** (owned by FR-047): the app still builds and typechecks.
- **FR-051-1**: The screen shows one `h1`, a total balance of `$17,058.55`, and two account cards with the `h2` headings "Everyday Checking" and "High-Yield Savings", masked numbers `•••• 1234` and `•••• 5678` with the accessible names `Account ending in 1234` and `Account ending in 5678`, current balances `$4,218.55` and `$12,840.00`, and available balances `$4,018.55` and `$12,840.00`.
- **FR-051-2**: Each card's "View details" and "Transfer" buttons have accessible names that include the account name (for example `View details for Everyday Checking`), and "View details" navigates to `#/transactions`.
- **FR-051-3**: At a 1280 px wide viewport the two cards sit side by side; at 600 px they stack; no console errors occur.

## Tests
- `example-app/tests/accounts.spec.ts`: `FR-051-1 account cards and balances`, `FR-051-2 action button names and navigation`, `FR-051-3 two per row from md, stacked below`

## Depends on
FR-048, FR-049

## Review
agent

## Visual changes
none

## Size
~200 changed lines.
