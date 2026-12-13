import { afterEach, describe, expect, it, vi } from "vitest";

interface ProjectEntry { test: { name: string; include: string[] } }

async function loadConfig(stryker: string) {
  vi.stubEnv("STRYKER", stryker);
  vi.resetModules();
  return (await import("../../../vitest.config.js")).default;
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("vitest config", () => {
  it("FR-001-3 vitest defines the four projects with passWithNoTests", async () => {
    const config = await loadConfig("");
    const test = config.test as { passWithNoTests: boolean; projects: ProjectEntry[] };
    expect(test.passWithNoTests).toBe(true);
    expect(test.projects.map((p) => [p.test.name, p.test.include])).toEqual([
      ["unit", ["tests/unit/**/*.test.ts"]],
      ["contract", ["tests/contract/**/*.test.ts"]],
      ["data", ["tests/data/**/*.test.ts"]],
      ["evals", ["tests/evals/**/*.test.ts"]],
    ]);
  });

  it("FR-002-1 STRYKER=1 limits the run to unit and memory contract tests", async () => {
    const config = await loadConfig("1");
    const test = config.test as { projects: ProjectEntry[] };
    expect(test.projects.map((p) => [p.test.name, p.test.include])).toEqual([
      ["unit", ["tests/unit/**/*.test.ts"]],
      ["contract", ["tests/contract/**/*.memory.test.ts"]],
    ]);
  });
});
