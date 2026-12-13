import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SERVER_NAME, SERVER_VERSION } from "../../src/version.js";

describe("version", () => {
  it("FR-001-5 server name and version come from package.json", () => {
    const pkg = JSON.parse(readFileSync("package.json", "utf8")) as { version: string };
    expect(SERVER_NAME).toBe("design-system-mcp");
    expect(SERVER_VERSION).toBe(pkg.version);
    expect(SERVER_VERSION).toMatch(/^\d+\.\d+\.\d+/);
  });
});
