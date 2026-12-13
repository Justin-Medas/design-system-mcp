# FR-031: get_component tool

## Track
C

## Goal
Add the `get_component` tool with case-insensitive name matching and did-you-mean errors.

## Spec references
- specs/01 §1, §2, §3, §5
- specs/07 §3
- specs/04 §5.1, §5.3, §5.4

## Scope
Create or change:
- `src/tools/get-component.ts`: strict input (`name` required, trimmed, 1 to 100 characters), the name matching of specs/01 §5, output with every field of specs/01 §5 (`props` sorted by name, `variants` with sorted keys, `muiVersion`), and `NOT_FOUND` for uncurated exports and unknown names, with `suggestions` from `didYouMean` (FR-004) over curated names and the two messages of specs/01 §5. The messages quote the name after the matching steps, and an uncurated export in its own spelling (specs/01 §5).
- `src/registry.ts`: add the tool to `TOOLS` at position 2.
- `tests/contract/get-component.memory.test.ts`, against the fixtures.

Out of scope:
- The other tools.

## Acceptance criteria
- **AC-GC-1**: `Button`, `button`, `BUTTON`, ` Button `, `@mui/material/Button`, `<Button />` all return Button.
- **AC-GC-2**: Output has every field of `01` §5; `variants` holds exactly the props with `values`; `import` is the exact line.
- **AC-GC-3**: `Buton` gives `NOT_FOUND` with first suggestion `Button`; `Txtfield` gives `TextField`; a name with no close match gives empty `suggestions` and the list_components message.
- **AC-GC-4**: An exported but uncurated name (`ButtonBase` in the fixtures) gives `NOT_FOUND` with the "exported by @mui/material but is not documented" message.
- Extends **AC-SRV-6** (owned by FR-030) for `get_component`: missing `name`; wrong type; empty, whitespace-only and 101-character `name`; an unknown field; non-object arguments.
- Extends **AC-SRV-8** and **AC-SRV-9** (owned by FR-030) for `get_component`.
- **FR-031-1**: The tool's `name`, `title` and `description` are the exact text of specs/01 §1 and §5, and `name` has its specs/01 §5 description in `inputSchema`.
- **FR-031-2**: The `NOT_FOUND` messages are exactly those of specs/01 §5: `No component named '<input>'. Did you mean: <s1>, <s2>?`, `No component named '<input>'. Use list_components to see available components.`, and `'<Name>' is exported by @mui/material but is not documented by this server.` followed by the same "Did you mean" or list_components sentence; `field` is `name`. `<Buton />` quotes `Buton`, and `buttonbase` quotes `'ButtonBase'`.

## Tests
- `tests/contract/get-component.memory.test.ts`: `AC-GC-1 name forms all resolve to Button`, `AC-GC-2 output fields, variants and import line`, `AC-GC-3 did-you-mean suggestions and no-match message`, `AC-GC-4 uncurated export message`, `AC-SRV-6 get_component <case>` (one `it` per case), `AC-SRV-8 get_component success and error results`, `AC-SRV-9 get_component repeated calls are byte-identical`, `FR-031-1 get_component name, title and description`, `FR-031-2 exact NOT_FOUND messages`

## Depends on
FR-004, FR-016, FR-018

## Review
agent

## Visual changes
none

## Size
~250 changed lines.
