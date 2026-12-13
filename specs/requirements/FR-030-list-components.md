# FR-030: list_components tool

## Track
C

## Goal
Add the `list_components` tool with the component filter of specs/07 §5.

## Spec references
- specs/01 §1, §2, §3, §4
- specs/07 §2, §5
- specs/04 §5.1, §5.3

## Scope
Create or change:
- `src/search/component-filter.ts`: `filterComponents(components, { category, query })` and `splitCamel`, per specs/07 §5.
- `src/tools/list-components.ts`: strict input (`category` optional `Category`; `query` optional, trimmed, 1 to 100 characters), field descriptions with `.meta`, output schema and handler (specs/01 §4).
- `src/registry.ts`: add the tool to `TOOLS` at position 1 (specs/01 §1).
- `tests/contract/list-components.memory.test.ts` through `tests/helpers/memory-client.ts`, against the fixtures.

Out of scope:
- The other tools.

## Acceptance criteria
- **AC-LC-1**: No arguments: every component, sorted by name, `total` equals the array length.
- **AC-LC-2**: `category`: exactly the components of that category.
- **AC-LC-3**: `query`: the matching rules of `07` §5, including the fixture examples there.
- **AC-LC-4**: `category` and `query` together: the intersection.
- **AC-LC-5**: No match: success with `total: 0` and `components: []`.
- **AC-LC-6**: Unknown category: `INVALID_INPUT`, `field: "category"`, `rule: "enum"`, message lists the six categories.
- **AC-SRV-6**: For every tool, each invalid input in its table (`01`) returns `INVALID_INPUT` with the `field`, `rule` and `message` of `01` §3.2: missing required, wrong type, out of range, enum mismatch, unknown field, non-object arguments; the next valid call succeeds. (This task covers `list_components`: wrong type for `category` and `query`; `query` empty, whitespace-only and 101 characters; unknown `category`; an unknown field; non-object arguments. FR-031, FR-032, FR-034 and FR-041 extend it.)
- **AC-SRV-8**: Every success result has `structuredContent` valid against the tool's output schema, and `JSON.parse(content[0].text)` deep-equals it; error results have no `structuredContent`. (This task covers `list_components`; the same tasks extend it.)
- **AC-SRV-9**: Calling any tool twice with the same input returns byte-identical results. (This task covers `list_components`; the same tasks extend it.)
- **FR-030-1**: The tool's `name`, `title` and `description` are the exact text of specs/01 §1 and §4, and each input field has its specs/01 §4 description in `inputSchema`.
- **FR-030-2**: `filterComponents` gives the specs/07 §5 examples against the fixtures: `query: "button"` gives Button and IconButton plus any component whose summary or keywords contain "button"; `query: "icon button"` gives IconButton; `category: "layout"` gives Box and Stack; and `splitCamel("IconButton")` is `"Icon Button"`.

## Tests
- `tests/unit/search/component-filter.test.ts`: `FR-030-2 filter examples and splitCamel`
- `tests/contract/list-components.memory.test.ts`: `AC-LC-1 no arguments lists every component sorted by name`, `AC-LC-2 category filter`, `AC-LC-3 query filter examples`, `AC-LC-4 category and query intersect`, `AC-LC-5 no match is an empty success`, `AC-LC-6 unknown category is an enum error listing the six categories`, `AC-SRV-6 list_components <case>` (one `it` per case), `AC-SRV-8 list_components success and error results`, `AC-SRV-9 list_components repeated calls are byte-identical`, `FR-030-1 list_components name, title and descriptions`

## Depends on
FR-004, FR-016, FR-018

## Review
agent

## Visual changes
none

## Size
~280 changed lines.
