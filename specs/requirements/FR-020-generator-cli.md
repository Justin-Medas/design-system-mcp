# FR-020: Snapshot generator command line

## Track
B

## Goal
Add the command-line shell of the snapshot generator (arguments, curation reading, validation before writing, write and check modes, exit codes), with the component and token builders passed in.

## Spec references
- specs/08 §1, §7
- specs/05 (intro), §4, §5, §6

## Scope
Create:
- `scripts/snapshot/cli.ts` exporting a `runGenerator` function (exact shape is the builder's choice) that: parses `--out <dir>` (default `data/`), `--curation <dir>` (default `curation/`) and `--check`; reads and schema-checks `components.json` and `token-usage.json` from the curation folder; calls the builders; puts `$schema` first; validates the output with the Zod schemas and the integrity checks exported by FR-014; on any problem prints every problem and exits 1 without writing; writes `JSON.stringify(value, null, 2) + "\n"`; in check mode compares bytes, exits 2 naming the differing or missing file, and exits 0 when both match.
- `tests/unit/scripts/generator-cli.test.ts`, using stub builders and temporary folders.

Out of scope:
- The real builders (FR-021 to FR-023).
- `scripts/generate-snapshot.ts` and the `snapshot` npm scripts (FR-028).

## Acceptance criteria
- **FR-020-1**: Write mode writes `components.json` and `tokens.json` to `--out` as 2-space JSON with a trailing newline, with `$schema` first (`../schemas/components.schema.json`, `../schemas/tokens.schema.json`), and exits 0.
- **FR-020-2**: Check mode exits 0 when both files match byte for byte, exits 2 and prints the file name when one differs or is missing, and writes nothing.
- **FR-020-3**: An output that fails a schema or integrity check, a builder that reports problems, or an invalid curation file makes the command print every problem, exit 1 and leave existing output files unchanged.
- **FR-020-4**: The builders receive the parsed curation files from the `--curation` folder.

## Tests
- `tests/unit/scripts/generator-cli.test.ts`: `FR-020-1 write mode output format`, `FR-020-2 check mode exit codes`, `FR-020-3 problems exit 1 and write nothing`, `FR-020-4 curation folder is passed to the builders`

## Depends on
FR-014, FR-018

## Review
agent

## Visual changes
none

## Size
~200 changed lines.
