# FR-022: Generator: props, DOM attribute sets and slots

## Track
B

## Goal
Extract each curated component's props, DOM attribute sets and slots from its Props type, as specs/08 §4.2 to §4.5 and §4.7 describe.

## Spec references
- specs/08 §4.2, §4.3, §4.4, §4.5, §4.7, §7
- specs/05 §1, §1.2, §1.3

## Scope
Create:
- `scripts/snapshot/props.ts`: a function that takes a type checker, a Props type and a location node and returns the props (sorted by name, keys in specs/05 §1.2 order), the component's DOM attribute set names, the attribute names per set for the top-level `domAttributeSets`, and the slots; plus a merge of the per-component sets into the sorted, unique top-level record.
- `tests/data/generator/props.test.ts`, which builds its own small program over the installed MUI (FR-021's program is not required).

Out of scope:
- Program setup for the full curated list (FR-021) and wiring (FR-028).

## Acceptance criteria
- **FR-022-1**: A property declared under `/node_modules/@mui/` is a prop, documented from that declaration; one declared only under `/node_modules/@types/react/` is a DOM attribute in the set named by the nearest enclosing interface or type alias; anything else is a prop.
- **FR-022-2**: For every prop listed with values in the specs/05 §7.1 table, the extracted `values` equal the table and `type` is those values as `'a' | 'b'` in code-point order, with ` | false` appended when the union has a `false` member (specs/08 §4.4; IconButton `edge` gives `'end' | 'start' | false` if 9.6.0 declares `'start' | 'end' | false`); a boolean prop, and a union containing `string`, `string & {}`, a number, `true` or `boolean`, have no `values`.
- **FR-022-3**: `required` is true only without `ts.SymbolFlags.Optional`: FormControlLabel `control` and Tooltip `children` and `title` are required; Button `variant` is not.
- **FR-022-4**: Without values, `type` is the declaration's annotation with whitespace runs collapsed (or `typeToString` with `NoTruncation`), cut to 299 characters plus `…` when longer than 300; `description` is the collapsed JSDoc, cut to 499 characters plus `…` when longer than 500; `default` is the trimmed `@default` text; `deprecated` and `deprecationNote` come from `@deprecated`.
- **FR-022-5**: TextField's `slots` are the property names of its non-nullable `slots` type with their descriptions, sorted by name; Box has `slots: []`. A slot `description` is the collapsed JSDoc cut to 299 characters plus `…` when longer than 300 (specs/08 §4.7, specs/05 §1.3; OQ-11).
- **FR-022-6**: The merged top-level `domAttributeSets` has sorted keys and sorted, unique values.

## Tests
- `tests/data/generator/props.test.ts`: `FR-022-1 props and DOM attributes are classified by declaration`, `FR-022-2 values match the specs/05 §7.1 table`, `FR-022-3 required flags`, `FR-022-4 type, description, default and deprecation text`, `FR-022-5 slots`, `FR-022-6 merged attribute sets`

## Depends on
FR-005, FR-018

## Review
agent

## Visual changes
none

## Size
~290 changed lines.
