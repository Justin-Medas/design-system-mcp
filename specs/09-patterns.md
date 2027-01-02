# 09 Patterns

Five financial screen patterns in `data/patterns/<id>.json` (schema in `05` §3). Each is drafted by a builder agent in its own task, marked `Review: human`, and merged as `provisional` once the reviewer agent approves. The pattern `status` stays `draft` until Justin approves (§4).

## 1. Scoring fields

These fields drive `recommend_pattern` (`07` §4). `name` and `summary` are exact. Triggers and keywords listed here are required; a builder MAY add more (schema maximum 20) as long as AC-RP-1, AC-RP-7 and every deterministic eval in `03` §2 still pass, and no trigger is shared between patterns (I-5).

| id | name | summary |
|---|---|---|
| `login` | `Login` | `A centered sign-in card with email and password fields, a remember me option and a primary sign in button.` |
| `account-overview` | `Account overview` | `Cards that show each account's name, masked number, current and available balance, with links to account details.` |
| `trade-entry` | `Trade entry` | `An order ticket form for symbol, buy or sell, quantity and order type, with a review step before the order is placed.` |
| `transaction-history` | `Transaction history` | `A filterable table of past transactions with date range, search, amounts and pagination.` |
| `dashboard` | `Portfolio dashboard` | `A dashboard with portfolio value, day change and gain summary cards, a holdings table and an allocation breakdown.` |

| id | Required triggers | Required keywords |
|---|---|---|
| `login` | `login`, `log in`, `sign in`, `signin`, `login screen`, `sign in form`, `user login`, `authentication`, `remember me`, `password login` | `auth`, `credentials`, `email`, `password`, `session` |
| `account-overview` | `account overview`, `account summary`, `account balances`, `balances overview`, `checking and savings`, `my accounts`, `accounts list`, `bank accounts` | `balance`, `checking`, `savings`, `available`, `deposit` |
| `trade-entry` | `trade entry`, `place a trade`, `place order`, `place an order`, `buy or sell`, `stock order`, `order ticket`, `trade ticket`, `buy stock`, `sell stock` | `trade`, `order`, `symbol`, `quantity`, `limit`, `market`, `stock`, `shares` |
| `transaction-history` | `transaction history`, `recent transactions`, `list of transactions`, `transactions table`, `account activity`, `activity history`, `statement`, `past transactions` | `transaction`, `date`, `filter`, `search`, `amount`, `payment` |
| `dashboard` | `dashboard`, `portfolio dashboard`, `portfolio overview`, `portfolio summary`, `holdings`, `performance summary`, `investment summary`, `investments` | `portfolio`, `holding`, `performance`, `allocation`, `gain`, `value` |

With exactly these fields, the deterministic evals score as follows (worked out with `07` §4): D-01 `login` 13, D-02 `trade-entry` 9, D-03 `transaction-history` 19 (next `account-overview` 3), D-04 `account-overview` 19 (next `dashboard` and `transaction-history` 3), D-09 `dashboard` 19.

## 2. Content per pattern

Every pattern's `components` lists exactly the MUI components its `exampleCode` uses. Layout and accessibility requirements below MUST be reflected in `layoutNotes`, `a11yNotes` and the code.

### 2.1 `login`

- **Components**: Container, Card, CardContent, Stack, Typography, TextField, FormControlLabel, Checkbox, Button, Link, Alert.
- **Layout**: `Container maxWidth="xs"` centered vertically with top margin from spacing; one Card; heading is `Typography variant="h5" component="h1"`; fields in `Stack spacing={2}`; email (`type="email"`, `autoComplete="email"`); password (`type="password"`, `autoComplete="current-password"`); remember me checkbox; full-width contained submit Button; "Forgot password?" Link below; an error Alert above the fields when sign-in fails.
- **Accessibility**: a real `form` element with `onSubmit` so Enter submits; every field labeled; the error Alert uses `role="alert"`; field errors use `error` and `helperText`; do not block paste; move focus to the Alert when sign-in fails; exactly one `h1`.

### 2.2 `account-overview`

- **Components**: Container, Stack, Typography, Grid, Card, CardContent, CardActions, Button, Divider.
- **Layout**: page heading (`component="h1"`); a total-balance line above the cards; a Grid of account Cards (full width on small screens, two per row from `md`); each Card shows account name (`component="h2"`), masked number (`•••• 1234`), current balance in a large Typography variant, available balance as secondary text, and CardActions with "View details" and "Transfer".
- **Accessibility**: masked numbers have an accessible name such as "Account ending in 1234"; action buttons include the account name in `aria-label` (for example "View details for Everyday Checking"); amounts use `Intl.NumberFormat` currency formatting; negative balances show a minus sign and text, not only color; heading levels do not skip.

### 2.3 `trade-entry`

- **Components**: Card, CardContent, Stack, Typography, Stepper, Step, StepLabel, TextField, ToggleButtonGroup, ToggleButton, FormControl, InputLabel, Select, MenuItem, InputAdornment, Divider, Button, Alert.
- **Layout**: a two-step Stepper, "Order details" then "Review". Step 1: symbol TextField (uppercased as typed), an exclusive ToggleButtonGroup for Buy and Sell, quantity TextField (`type="number"`, minimum 1, `inputMode="numeric"`), order type Select (Market, Limit, Stop), and a price TextField with a `$` InputAdornment shown only for Limit and Stop; an estimated total line, which reads `Estimated total: —` (an em dash, no amount) in the `exampleCode` while the form is invalid (the example app's Trade screen has no quotes and uses words instead, FR-052); "Review order" disabled until the form is valid. Step 2: a summary of every field and the estimate, with "Edit" (back) and "Place order". After placing, a success Alert with a mock order id.
- **Accessibility**: the ToggleButtonGroup has `aria-label="Order side"`; validation messages use `error` and `helperText`; placing an order always goes through the review step; focus moves to the success Alert after placing; units appear in labels (for example "Limit price (USD)").

### 2.4 `transaction-history`

- **Components**: Card, CardHeader, CardContent, Stack, TextField, InputAdornment, TableContainer, Table, TableHead, TableBody, TableRow, TableCell, TableSortLabel, TablePagination, Chip, Typography.
- **Layout**: a filter row with a search TextField (search icon in an InputAdornment) and From and To date TextFields (`type="date"`); a Table with Date, Description, Category (Chip) and Amount (right-aligned) columns; sort by Date with TableSortLabel, newest first by default; TablePagination with 10 rows per page; an empty-state row spanning all columns: "No transactions match your filters."
- **Accessibility**: the Table has an `aria-label` ("Transactions"); the sorted header cell sets `sortDirection`; amounts show a sign and are not only color-coded; date fields are labeled "From" and "To"; the search field is labeled "Search transactions"; the visible result count is in an element with `aria-live="polite"`.

### 2.5 `dashboard`

- **Components**: AppBar, Toolbar, Typography, Container, Grid, Card, CardHeader, CardContent, Stack, TableContainer, Table, TableHead, TableBody, TableRow, TableCell, LinearProgress, Chip.
- **Layout**: an AppBar with the page title; three summary Cards in a Grid (Total value, Day change, Total gain); a holdings Table (Symbol, Name, Shares, Price, Value, Day change); an allocation Card with one labeled LinearProgress per asset class and its percentage. No chart library.
- **Accessibility**: each summary value has a visible text label; gains and losses use a sign and an arrow icon as well as color, with the icon `aria-hidden`; each LinearProgress has an accessible name and `aria-valuetext` (for example "Stocks 62%"); the main content is inside a `main` landmark (`Container component="main"`).

## 3. `exampleCode` rules (all patterns)

1. One TSX module that default-exports a function component named after the id in PascalCase plus `Pattern` (`LoginPattern`, `AccountOverviewPattern`, `TradeEntryPattern`, `TransactionHistoryPattern`, `DashboardPattern`).
2. Imports only from `react`, `@mui/material` (named imports) and `@mui/icons-material/<Icon>` (default imports).
3. Mock data is declared as typed constants in the file. No `fetch`, no `Date.now()`, no `new Date()` without arguments, no `Math.random()`.
4. Uses every component in `components` and no other MUI component.
5. Zero `validate_code` issues of any severity (AC-VC-5).
6. Zero errors in the typecheck sandbox (AC-DATA-4).
7. At most 250 lines.
8. Currency is formatted with `new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })`.
9. State uses React hooks only (`useState`, `useMemo`); no state libraries.

## 4. Review and approval

1. The builder writes the pattern with `status: "draft"`. The reviewer agent checks it against §1 to §3 and the tests.
2. On APPROVE the task merges to `integration` as `provisional` and joins the Human Review Queue in `PROGRESS.md`.
3. Justin reviews financial sense, accessibility and layout. If he approves, the orchestrator opens a small PR that sets `status: "approved"`, `reviewedBy: "Justin"`, `reviewedAt: <date>`, and the task becomes `merged`.
4. If he rejects, the planner adds a fix task that cites his comments.

The example app screens (`10`) follow these same patterns, so a pattern change that alters layout also needs a matching screen change and a declared visual change.
