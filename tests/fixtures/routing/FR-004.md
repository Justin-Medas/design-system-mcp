# FR-004: Text normalization and did-you-mean

## Track
A

## Goal
Add the pure text functions of specs/07 §2 and §3, shared by the data schemas, the tools and the validator.

## Spec references
- specs/07 §1, §2, §3
- specs/04 §2

## Scope
Create:
- `src/search/normalize.ts`: `normalize`, `tokenize`, `stem` and the stopword list of specs/07 §2.
- `src/search/did-you-mean.ts`: `didYouMean(input, candidates, max = 3)` with optimal string alignment distance (specs/07 §3).

Out of scope:
- Pattern scoring (FR-033) and the component filter (FR-030).

## Acceptance criteria
- **FR-004-1**: `normalize` follows specs/07 §2: `"Sign-In Screen!"` gives `"sign in screen"` and `"Café  P&L"` gives `"cafe p l"`.
- **FR-004-2**: `tokenize` drops empty and single-character words and the specs/07 §2 stopwords (checked before stemming), stems each word and keeps unique words in first-appearance order: `"Show my recent transactions and rows of transactions"` gives `["recent", "transaction", "row"]`.
- **FR-004-3**: `stem` applies the first matching rule of specs/07 §2: `entries` gives `entry`, `transactions` gives `transaction`, `rows` gives `row`, `ties` gives `tie`; `class`, `status`, `analysis` and `gas` are unchanged.
- **FR-004-4**: `didYouMean` gives the specs/07 §3 examples: `Buton` over the 13 fixture component names of specs/05 §7.1 gives `["Button"]`; `Txtfield` gives `["TextField"]`; `colour` over Button's fixture prop names gives `["color"]`; `big` over `["contained", "outlined", "text"]` gives `[]`.
- **FR-004-5**: Candidates are kept and ordered as specs/07 §3 says: by distance, then those whose key starts with the input key, then key in code-point order; the prefix rule needs an input key of at least 3 characters and the contains rule at least 4; an adjacent transposition costs 1; at most `max` results, in original spelling, without duplicates.

## Tests
- `tests/unit/search/normalize.test.ts`: `FR-004-1 normalize examples`, `FR-004-2 tokenize drops stopwords and short words and keeps first-appearance order`, `FR-004-3 stem rules`
- `tests/unit/search/did-you-mean.test.ts`: `FR-004-4 specs/07 §3 examples`, `FR-004-5 keep rules, ordering, transposition and max`

## Depends on
FR-001

## Review
agent

## Visual changes
none

## Size
~220 changed lines.
