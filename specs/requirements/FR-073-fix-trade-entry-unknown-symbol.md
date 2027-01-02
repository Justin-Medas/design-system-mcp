# FR-073: Fix: trade entry rejects a symbol with no quote

## Track
D

## Goal
Make the `trade-entry` pattern treat a symbol that is not in its mock quotes as an error on the Symbol field, so an order for it can never reach the review step, and show no amount in the estimated total while the form is invalid.

## Spec references
- specs/09 §2.3, §3, §4
- specs/03 §2 (D-02)

## Scope
This fixes FR-037 (#117, merged as provisional). Justin rejected it on #117:

> A market order for a symbol with no quote (for example ZZZZ) is valid: unitPrice falls back to 0, so the form shows an estimated total of $0.00 and the order can be reviewed and placed. Treat a symbol that is not in the mock quotes as an error on the Symbol field, for example "Enter a known symbol", so Review order stays disabled, and add a test that fails if an unknown symbol can reach the review step.

In `exampleCode` today, `errors.symbol` only checks for an empty symbol, and a market order prices a missing quote with `?? 0`.

Change:
- `data/patterns/trade-entry.json`: the `exampleCode` validation and the step 1 "Estimated total" line, and only what they need. `status` stays `"draft"`; Justin sets it to `"approved"` when he approves this task (specs/09 §4).
- `tests/data/patterns/trade-entry.test.ts`: add the FR-073 tests. The FR-037 tests stay as they are.

Out of scope:
- The Trade screen of the example app (FR-052, `example-app/src/screens/TradeScreen.tsx`). It has no quotes and shows "Market price at execution" for a market order; Justin's comment is about the pattern.
- The other patterns, `name`, `summary`, `triggers`, `keywords` and `components`.
- New dependencies. The render test uses `typescript`, `react`, `react-dom` and `@mui/material`, which are already dev dependencies.

## Acceptance criteria
- **FR-073-1**: In the `exampleCode`, a non-empty symbol that is not the `symbol` of an entry in the typed mock quotes constant is an error on the Symbol field: once that field is touched, the Symbol `TextField` has `error` set (its input has `aria-invalid="true"`) and its `helperText` is exactly `Enter a known symbol`. An empty symbol still gives `Enter a symbol`.
- **FR-073-2**: While the symbol is unknown (for example `ZZZZ`), the `Review order` Button is disabled for each order type, Market, Limit and Stop, even when the quantity (for example `10`) and, for Limit and Stop, the price (for example `100`) are valid. The review step's `Place order` Button is not rendered.
- **FR-073-3**: No price is made up for a symbol without a quote: the `exampleCode` has no fallback from a missing quote to a number (no `?? 0` or `|| 0` after the quotes lookup), and the `Review order` Button is enabled only when the symbol has a quote.
- **FR-073-4** (control): With the symbol of the first entry of the mock quotes constant, quantity `10` and order type Market, the `Review order` Button is enabled and the "Estimated total" line shows 10 times that entry's price, formatted as specs/09 §3 rule 8 (for `AAPL` at 189.5: `$1,895.00`).
- **FR-073-6** (OQ-23): While the form is invalid, the step 1 line reads exactly `Estimated total: —` (U+2014) and contains no `$`. This holds for the untouched empty form, for the unknown symbol `ZZZZ` with quantity `10` and order type Market, and for `AAPL` with an empty quantity.
- **FR-073-5**: The trade-entry tests from FR-037 (`AC-PAT-1`, `AC-PAT-2`, `AC-PAT-3`, `AC-VC-5`, `AC-DATA-4`, `AC-RP-1`, `FR-037-1`) pass without being changed, so the code still has zero `validate_code` issues, typechecks in the sandbox and stays within 250 lines.

## Tests
FR-073-1, FR-073-2, FR-073-4 and FR-073-6 are checked on rendered output, not on source text. The test transpiles `exampleCode` with `typescript`'s `transpileModule` (CommonJS, `jsx: react-jsx`), loads it with the real `react`, `react/jsx-runtime` and `@mui/material`, gives the component the state each case needs (for example by wrapping `useState` from `react` so it returns the case's values for the symbol, quantity, order type, price and touched fields), and renders `TradeEntryPattern` with `renderToStaticMarkup` from `react-dom/server`. The tests must fail if the known-symbol check is removed from `errors.symbol`, or if an invalid form shows `$0.00` again.

- `tests/data/patterns/trade-entry.test.ts`:
  - `FR-073-1 an unknown symbol shows "Enter a known symbol" on the touched Symbol field`
  - `FR-073-1 an empty symbol still shows "Enter a symbol"`
  - `FR-073-2 an unknown symbol keeps Review order disabled for Market, Limit and Stop`
  - `FR-073-3 exampleCode has no fallback price for a symbol without a quote`
  - `FR-073-4 a quoted symbol enables Review order and shows the estimated total`
  - `FR-073-6 an invalid form shows a dash instead of an estimated total`
- FR-073-5 is covered by the existing tests in the same file.

## Depends on
FR-037

## Review
human

## Visual changes
none

## Size
~110 changed lines: ~10 lines of TSX inside `exampleCode` (data, not counted as source) and ~100 lines of tests.
