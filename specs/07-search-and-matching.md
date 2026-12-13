# 07 Search and matching

Small, deterministic text functions. No embeddings, no external libraries (the server makes no model or network calls).

## 1. Where they are used

| Function | File | Used by |
|---|---|---|
| `normalize`, `tokenize` | `src/search/normalize.ts` | everything below |
| `didYouMean` | `src/search/did-you-mean.ts` | `get_component` errors, `unknown-component`, `unknown-prop`, `invalid-variant` fixes |
| `scorePatterns` | `src/search/pattern-score.ts` | `recommend_pattern` |
| `filterComponents` | `src/search/component-filter.ts` | `list_components` |

## 2. Normalize and tokenize

`normalize(s)`:

1. Unicode NFKD, then remove combining marks (`\p{M}`).
2. Lowercase.
3. Replace every run of characters outside `[a-z0-9]` with one space.
4. Trim.

Examples: `"Sign-In Screen!"` gives `"sign in screen"`; `"Café  P&L"` gives `"cafe p l"`.

`tokenize(s)`: split `normalize(s)` on spaces, drop empty strings and single-character words, drop stopwords (checked before stemming), stem each word, keep unique words in first-appearance order.

Stopwords: `a an and or the of for to in on at by with from into my our your their its i we me us you it is are be this that these those some any all using use build create make need needs want show shows display screen page view ui`

`stem(w)`, first matching rule:

1. Length greater than 4 and ends with `ies`: replace `ies` with `y` (`entries` to `entry`).
2. Length greater than 3, ends with `s`, and does not end with `ss`, `us` or `is`: drop the `s` (`transactions` to `transaction`, `rows` to `row`).
3. Otherwise unchanged.

## 3. Did you mean

`didYouMean(input, candidates, max = 3)`:

1. Key of a string: lowercase it and remove everything outside `[a-z0-9]`.
2. For each candidate, `d` = optimal string alignment distance (Levenshtein plus adjacent transposition) between the keys.
3. Keep a candidate when `d <= max(2, floor(len(inputKey) / 3))`, or when `len(inputKey) >= 3` and the candidate key starts with the input key, or when `len(inputKey) >= 4` and the candidate key contains the input key.
4. Sort by `d` ascending, then candidates whose key starts with the input key first, then candidate key in code-point order.
5. Return the first `max` candidates in their original spelling, without duplicates.

Examples (curated names from the fixtures): `Buton` gives `["Button"]`; `Txtfield` gives `["TextField"]`; `colour` against Button's props gives `["color"]`; `big` against `["contained", "outlined", "text"]` gives `[]`.

## 4. Pattern ranking

### 4.1 Per-pattern term sets (built once at load)

- `T` (trigger tokens): union of `tokenize(t)` for every trigger.
- `K` (keyword tokens): union of `tokenize(k)` for every keyword, minus `T`.
- `X` (text tokens): `tokenize(name + " " + summary)`, minus `T` and `K`.

### 4.2 Query terms

`N = tokenize(need)`. `needNorm = normalize(need)`.

### 4.3 Score

```
phrase = 10 if some trigger t has (" " + needNorm + " ").includes(" " + t + " ") else 0
score  = phrase + 3 * |N ∩ T| + 2 * |N ∩ K| + 1 * |N ∩ X|
```

Triggers are stored already normalized (`05` §3), so `t` is used as is.

### 4.4 Match reason

- `terms` = `N ∩ (T ∪ K ∪ X)`, sorted in code-point order.
- With `phrase`: `Matched trigger "<t>"`, where `t` is the first trigger in declared order that matched; then, if `terms` is not empty, `; matching terms: <terms joined by ", ">`; then `.`.
- Without `phrase`: `Matching terms: <terms joined by ", ">.`

### 4.5 Ranking

Drop patterns with score 0. Sort by score descending, then `id` in code-point order. Return the first `limit`. If nothing is left, `recommend_pattern` returns `NO_MATCH` (`01` §7).

### 4.6 Fixture contract

The fixture patterns (`05` §7.3) MUST use exactly these scoring fields so the table below holds. Other fields are free within the schema.

| id | name | summary | triggers | keywords |
|---|---|---|---|---|
| `fixture-sign-in` | `Sign-in form` | `A centered card with email and password fields and a primary submit button.` | `sign in`, `log in`, `login`, `sign in form`, `login page` | `auth`, `password`, `email`, `credentials` |
| `fixture-order-form` | `Order form` | `A compact form to choose an instrument, side, quantity and order type before submitting.` | `order form`, `place an order`, `buy or sell`, `order entry`, `new order` | `quantity`, `trade`, `side`, `instrument` |
| `fixture-data-table` | `Data table` | `A card with a title, a row of actions and a table of records.` | `data table`, `table of records`, `list of items`, `records list`, `item table` | `rows`, `columns`, `records`, `sort` |

Expected results against the fixtures (AC-RP-2):

| `need` | `limit` | Result (`id` score) | First `matchReason` |
|---|---|---|---|
| `sign in screen` | 3 | `fixture-sign-in` 13 | `Matched trigger "sign in"; matching terms: sign.` |
| `place a stock trade` | 3 | `fixture-order-form` 5 | `Matching terms: place, trade.` |
| `list of recent records` | 3 | `fixture-data-table` 6 | `Matching terms: list, record.` |
| `email and password form` | 3 | `fixture-sign-in` 7, `fixture-order-form` 3 | `Matching terms: email, form, password.` |
| `email and password form` | 1 | `fixture-sign-in` 7 | same |
| `card with a table of records` | 3 | `fixture-data-table` 17, `fixture-sign-in` 1 | `Matched trigger "table of records"; matching terms: card, record, table.` |
| `card` | 3 | `fixture-data-table` 1, `fixture-sign-in` 1 | `Matching terms: card.` |
| `weather forecast` | 3 | `NO_MATCH`, suggestions `fixture-data-table`, `fixture-order-form`, `fixture-sign-in` | n/a |

## 5. Component filter

`filterComponents(components, { category, query })`:

1. With `category`: keep components whose `category` equals it.
2. With `query`: `q = normalize(query).split(" ")` (no stopwords, no stemming). Each component's haystack is `normalize(name + " " + splitCamel(name) + " " + summary + " " + keywords.join(" "))`, where `splitCamel("IconButton")` is `"Icon Button"`. Keep the component when every word of `q` is a substring of the haystack.
3. Sort by `name` in code-point order.

Examples against the fixtures: `query: "button"` gives Button and IconButton (and any component whose summary or keywords contain "button"); `query: "icon button"` gives IconButton; `category: "layout"` gives Box and Stack.
