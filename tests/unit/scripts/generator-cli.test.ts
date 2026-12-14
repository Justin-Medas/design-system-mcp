import {
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
  mkdirSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  type Builders,
  type CurationData,
  type TokenUsageData,
  runGenerator,
} from "../../../scripts/snapshot/cli.js";

const FIXTURE_DIR = join(process.cwd(), "tests/fixtures/data");
const COMPONENTS_SCHEMA = "../schemas/components.schema.json";
const TOKENS_SCHEMA = "../schemas/tokens.schema.json";

function fixtureBody(name: string): Record<string, unknown> {
  const parsed = JSON.parse(
    readFileSync(join(FIXTURE_DIR, name), "utf8"),
  ) as Record<string, unknown>;
  const rest = { ...parsed };
  delete rest.$schema;
  return rest;
}

function expectedText(schema: string, body: Record<string, unknown>): string {
  return JSON.stringify({ $schema: schema, ...body }, null, 2) + "\n";
}

function stubBuilders(overrides: Partial<Builders> = {}): Builders {
  return {
    buildComponents: () => ({
      value: fixtureBody("components.json"),
      problems: [],
    }),
    buildTokens: () => ({ value: fixtureBody("tokens.json"), problems: [] }),
    ...overrides,
  };
}

function collector() {
  const err: string[] = [];
  return { err, io: { err: (line: string) => err.push(line) } };
}

describe("generator CLI", () => {
  let root: string;
  let out: string;
  let curation: string;

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), "fr020-"));
    out = join(root, "data");
    curation = join(root, "curation");
    mkdirSync(curation);
    writeFileSync(
      join(curation, "components.json"),
      JSON.stringify({ components: {} }),
    );
    writeFileSync(
      join(curation, "token-usage.json"),
      JSON.stringify({ rules: [] }),
    );
  });

  afterEach(() => {
    rmSync(root, { recursive: true, force: true });
  });

  it("FR-020-1 write mode output format", () => {
    const { err, io } = collector();
    const code = runGenerator(
      ["--out", out, "--curation", curation],
      stubBuilders(),
      io,
    );

    expect(code).toBe(0);
    expect(err).toEqual([]);
    const components = readFileSync(join(out, "components.json"), "utf8");
    const tokens = readFileSync(join(out, "tokens.json"), "utf8");
    expect(components).toBe(
      expectedText(COMPONENTS_SCHEMA, fixtureBody("components.json")),
    );
    expect(tokens).toBe(
      expectedText(TOKENS_SCHEMA, fixtureBody("tokens.json")),
    );
    expect(
      components.startsWith(
        `{\n  "$schema": "${COMPONENTS_SCHEMA}",\n  "meta": {`,
      ),
    ).toBe(true);
    expect(components.endsWith("}\n")).toBe(true);
  });

  it("FR-020-2 check mode exit codes", () => {
    const first = collector();
    expect(
      runGenerator(
        ["--out", out, "--curation", curation],
        stubBuilders(),
        first.io,
      ),
    ).toBe(0);

    const same = collector();
    expect(
      runGenerator(
        ["--out", out, "--curation", curation, "--check"],
        stubBuilders(),
        same.io,
      ),
    ).toBe(0);
    expect(same.err).toEqual([]);

    writeFileSync(join(out, "tokens.json"), "{}\n");
    const differs = collector();
    expect(
      runGenerator(
        ["--out", out, "--curation", curation, "--check"],
        stubBuilders(),
        differs.io,
      ),
    ).toBe(2);
    expect(differs.err).toEqual(["tokens.json: differs from generated output"]);
    expect(readFileSync(join(out, "tokens.json"), "utf8")).toBe("{}\n");

    expect(
      runGenerator(
        ["--out", out, "--curation", curation],
        stubBuilders(),
        collector().io,
      ),
    ).toBe(0);
    rmSync(join(out, "components.json"));
    const missing = collector();
    expect(
      runGenerator(
        ["--out", out, "--curation", curation, "--check"],
        stubBuilders(),
        missing.io,
      ),
    ).toBe(2);
    expect(missing.err).toEqual([
      `components.json: missing at ${join(out, "components.json")}`,
    ]);
  });

  it("FR-020-3 problems exit 1 and write nothing", () => {
    mkdirSync(out);
    writeFileSync(join(out, "components.json"), "old components\n");
    writeFileSync(join(out, "tokens.json"), "old tokens\n");

    const builderProblems = collector();
    const problemBuilders = stubBuilders({
      buildComponents: () => ({
        value: {},
        problems: ["first problem", "second problem"],
      }),
    });
    expect(
      runGenerator(
        ["--out", out, "--curation", curation],
        problemBuilders,
        builderProblems.io,
      ),
    ).toBe(1);
    expect(builderProblems.err).toEqual(["first problem", "second problem"]);

    const badComponents = fixtureBody("components.json");
    (badComponents.meta as Record<string, unknown>).componentCount = 999;
    const integrity = collector();
    const integrityBuilders = stubBuilders({
      buildComponents: () => ({ value: badComponents, problems: [] }),
    });
    expect(
      runGenerator(
        ["--out", out, "--curation", curation],
        integrityBuilders,
        integrity.io,
      ),
    ).toBe(1);
    expect(integrity.err.length).toBeGreaterThan(0);
    expect(
      integrity.err.some((line) => line.startsWith("components.json:")),
    ).toBe(true);

    const schemaFail = collector();
    const schemaBuilders = stubBuilders({
      buildTokens: () => ({ value: { meta: "nope" }, problems: [] }),
    });
    expect(
      runGenerator(
        ["--out", out, "--curation", curation],
        schemaBuilders,
        schemaFail.io,
      ),
    ).toBe(1);
    expect(schemaFail.err.some((line) => line.startsWith("tokens.json:"))).toBe(
      true,
    );

    writeFileSync(join(curation, "components.json"), "{ not json");
    const badCuration = collector();
    expect(
      runGenerator(
        ["--out", out, "--curation", curation],
        stubBuilders(),
        badCuration.io,
      ),
    ).toBe(1);
    expect(badCuration.err).toHaveLength(1);
    expect(badCuration.err[0]).toMatch(/^components\.json: invalid JSON: /);

    expect(readFileSync(join(out, "components.json"), "utf8")).toBe(
      "old components\n",
    );
    expect(readFileSync(join(out, "tokens.json"), "utf8")).toBe("old tokens\n");
  });

  it("FR-020-3 schema-invalid curation files print every problem, exit 1 and write nothing", () => {
    mkdirSync(out);
    writeFileSync(join(out, "components.json"), "old components\n");
    writeFileSync(join(out, "tokens.json"), "old tokens\n");
    writeFileSync(
      join(curation, "components.json"),
      JSON.stringify({ components: { lowercase: {} } }),
    );
    writeFileSync(
      join(curation, "token-usage.json"),
      JSON.stringify({
        rules: [{ match: "palette.primary.main", usage: "short" }],
      }),
    );

    const buildComponents = vi.fn(() => ({ value: {}, problems: [] }));
    const buildTokens = vi.fn(() => ({ value: {}, problems: [] }));
    const { err, io } = collector();
    const code = runGenerator(
      ["--out", out, "--curation", curation],
      { buildComponents, buildTokens },
      io,
    );

    expect(code).toBe(1);
    expect(buildComponents).not.toHaveBeenCalled();
    expect(buildTokens).not.toHaveBeenCalled();
    expect(err).toEqual([
      "components.json: components.lowercase: Invalid key in record",
      "token-usage.json: rules.0.usage: Too small: expected string to have >=10 characters",
    ]);
    expect(readFileSync(join(out, "components.json"), "utf8")).toBe(
      "old components\n",
    );
    expect(readFileSync(join(out, "tokens.json"), "utf8")).toBe("old tokens\n");
  });

  it("FR-020-4 curation folder is passed to the builders", () => {
    const components = { components: {} };
    const usage = {
      rules: [
        {
          match: "palette.primary.main",
          usage: "Primary actions, links and focused inputs.",
        },
      ],
    };
    writeFileSync(
      join(curation, "components.json"),
      JSON.stringify(components),
    );
    writeFileSync(join(curation, "token-usage.json"), JSON.stringify(usage));

    const seenComponents: CurationData[] = [];
    const seenTokens: [TokenUsageData, CurationData][] = [];
    const { io } = collector();
    const builders: Builders = {
      buildComponents: (curation) => {
        seenComponents.push(curation);
        return { value: fixtureBody("components.json"), problems: [] };
      },
      buildTokens: (tokenUsage, curation) => {
        seenTokens.push([tokenUsage, curation]);
        return { value: fixtureBody("tokens.json"), problems: [] };
      },
    };

    expect(
      runGenerator(["--out", out, "--curation", curation], builders, io),
    ).toBe(0);
    expect(seenComponents).toEqual([components]);
    expect(seenTokens).toEqual([[usage, components]]);
  });

  it("FR-020-3 unknown argument exits 1 without calling builders", () => {
    const buildComponents = vi.fn(() => ({ value: {}, problems: [] }));
    const { err, io } = collector();
    expect(
      runGenerator(["--bogus"], stubBuilders({ buildComponents }), io),
    ).toBe(1);
    expect(err).toEqual(["generate-snapshot: unknown argument --bogus"]);
    expect(buildComponents).not.toHaveBeenCalled();
  });
});
