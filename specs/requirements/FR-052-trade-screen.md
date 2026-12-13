# FR-052: Trade screen

## Track
F

## Goal
Build `TradeScreen` following the `trade-entry` pattern of specs/09 §2.3, placing orders through `POST /api/orders`.

## Spec references
- specs/10 §2, §3, §4
- specs/09 §2.3

## Scope
Create or change:
- `example-app/src/screens/TradeScreen.tsx`: replaces the placeholder with the two-step layout, components and accessibility of specs/09 §2.3; "Place order" calls `POST /api/orders` and shows the returned id.
- `example-app/tests/trade.spec.ts` (test location agreed in PQ-12).

Out of scope:
- Other screens and baselines (FR-055).

## Acceptance criteria
- Extends **AC-APP-1** (owned by FR-047): the app still builds and typechecks.
- **FR-052-1**: The "Order details" step shows a Symbol field that uppercases what is typed, an "Order side" toggle group with Buy and Sell, a Quantity field (`type="number"`, `inputmode="numeric"`, minimum 1), an order type select with Market, Limit and Stop, and an estimated total; a price field with a `$` adornment and a label that names the unit (for example `Limit price (USD)`) appears only for Limit and Stop.
- **FR-052-2**: "Review order" is disabled until the form is valid, and invalid fields show their error state and helper text; the "Review" step lists every field and the estimate; "Edit" returns to step 1 with the values kept.
- **FR-052-3**: "Place order" sends the order, shows a success Alert containing `ORD-1001` and moves focus to it; no console errors occur.

## Tests
- `example-app/tests/trade.spec.ts`: `FR-052-1 order details fields and conditional price`, `FR-052-2 validation, review step and edit`, `FR-052-3 placing the order shows the focused success alert`

## Depends on
FR-048, FR-049

## Review
agent

## Visual changes
none

## Size
~300 changed lines.
