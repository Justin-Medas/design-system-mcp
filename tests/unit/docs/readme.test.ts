import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { loadData } from "../../../src/data/load.js";
import type { Logger } from "../../../src/logger.js";
import { connectMemory } from "../../helpers/memory-client.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const readme = readFileSync(resolve(root, "README.md"), "utf8");

const silentLogger: Logger = {
  error: () => undefined,
  warn: () => undefined,
  info: () => undefined,
  debug: () => undefined,
};

// Rows of the tool table: "| `name` | Title | ... |".
function readToolTable(): Array<{ name: string; title: string }> {
  const rows: Array<{ name: string; title: string }> = [];
  for (const line of readme.split("\n")) {
    const match = /^\| `([a-z_]+)` \| ([^|]+?) \|/.exec(line);
    if (match !== null) {
      rows.push({ name: match[1] ?? "", title: match[2] ?? "" });
    }
  }
  return rows;
}

describe("README", () => {
  it("FR-064-1 client setup snippets", () => {
    expect(readme).toContain(
      "claude mcp add design-system -- node /absolute/path/to/design-system-mcp/dist/index.js",
    );
    expect(readme).toContain(
      '{ "mcpServers": { "design-system": { "command": "node", "args": ["/absolute/path/to/design-system-mcp/dist/index.js"] } } }',
    );
    expect(readme).toContain("claude_desktop_config.json");
    expect(readme).not.toContain("Status: under construction");
  });

  it("FR-064-2 tool table matches tools/list", async () => {
    const data = loadData(resolve(root, "tests/fixtures/data"));
    const connection = await connectMemory({ data, logger: silentLogger });
    try {
      const listed = await connection.client.listTools();
      const expected = listed.tools.map((tool) => ({ name: tool.name, title: tool.title ?? "" }));
      expect(expected.map((tool) => tool.name)).toEqual([
        "list_components",
        "get_component",
        "get_tokens",
        "recommend_pattern",
        "validate_code",
      ]);
      expect(readToolTable()).toEqual(expected);
    } finally {
      await connection.close();
    }
  });

  it("FR-064-3 configuration, credits, license and links", () => {
    expect(readme).toContain("`DS_MCP_DATA_DIR`");
    expect(readme).toContain("`<package root>/data`");
    expect(readme).toContain("`DS_MCP_LOG_LEVEL`");
    expect(readme).toContain("`warn`");
    expect(readme).toMatch(/MUI[^\n]*MIT/);
    expect(readme).toMatch(/^MIT, see \[LICENSE\]\(LICENSE\)/m);

    const relativeLinks = [...readme.matchAll(/\]\(([^)\s]+)\)/g)]
      .map((match) => match[1] ?? "")
      .filter((target) => !/^(https?:|mailto:|#)/.test(target))
      .map((target) => target.split("#")[0] ?? "");
    expect(relativeLinks.length).toBeGreaterThan(0);
    const missing = relativeLinks.filter((target) => !existsSync(resolve(root, target)));
    expect(missing).toEqual([]);
  });
});
