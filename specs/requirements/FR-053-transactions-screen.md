# FR-053: Transactions screen

## Track
F

## Goal
Build `TransactionsScreen` following the `transaction-history` pattern of specs/09 §2.4, filtering, sorting and paging through `GET /api/transactions`.

## Spec references
- specs/10 §2, §3, §4
- specs/09 §2.4

## Scope
Create or change:
- `example-app/src/screens/TransactionsScreen.tsx`: replaces the placeholder with the layout, components and accessibility of specs/09 §2.4; filters, sort and page call the API (with the parameter formats documented in `api.ts`, FR-049); search is debounced by 300 ms.
- `example-app/tests/transactions.spec.ts` (test location agreed in PQ-12).
- `example-app/src/api.ts`: add `category: string` to `Transaction` (specs/10 §3, OQ-14).
- `example-app/src/mocks/data.ts`: give each transaction the category of its merchant (specs/10 §3 table).
- `example-app/tests/api.spec.ts`: add the FR-053-4 test.

Out of scope:
- Other screens and baselines (FR-055).

## Acceptance criteria
- Extends **AC-APP-1** (owned by FR-047): the app still builds and typechecks.
- **FR-053-1**: The screen shows a search field labeled `Search transactions` with a search icon, `From` and `To` date fields, and a table labeled `Transactions` with the columns Date, Description, Category (a Chip) and Amount (right-aligned, with a sign, formatted by `formatCurrency` of FR-048, for example `-$5.00`); 10 rows per page with pagination; sorted by date, newest first, with `aria-sort="descending"` on the Date header.
- **FR-053-2**: Typing in search sends one `GET /api/transactions` request with `q`, 300 ms after the last keystroke; changing From, To, the sort or the page sends a request with those parameters.
- **FR-053-3**: When nothing matches, one row spanning all columns says `No transactions match your filters.`; the visible result count reads `<total> transactions` (`1 transaction` when the total is 1) and is inside an element with `aria-live="polite"`; no console errors occur.
- **FR-053-4**: Every transaction `GET /api/transactions` returns has the `category` that specs/10 §3 gives its merchant, and the Category column shows it in a Chip.

## Tests
- `example-app/tests/transactions.spec.ts`: `FR-053-1 filters, table, sort and pagination`, `FR-053-2 debounced search and filter requests`, `FR-053-3 empty state and live result count`, `FR-053-4 category chips`
- `example-app/tests/api.spec.ts`: `FR-053-4 transactions carry their merchant's category`

## Depends on
FR-048, FR-049

## Review
agent

## Visual changes
none

## Size
~310 changed lines.
