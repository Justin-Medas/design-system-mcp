import { describe, expect, it } from "vitest";
import config from "../../../vitest.config.js";

describe("vitest config", () => {
  it("FR-001-3 vitest defines the four projects with passWithNoTests", () => {
    const test = config.test as { passWithNoTests: boolean; projects: { test: { name: string; include: string[] } }[] };
    expect(test.passWithNoTests).toBe(true);
    expect(test.projects.map((p) => [p.test.name, p.test.include])).toEqual([
      ["unit", ["tests/unit/**/*.test.ts"]],
      ["contract", ["tests/contract/**/*.test.ts"]],
      ["data", ["tests/data/**/*.test.ts"]],
      ["evals", ["tests/evals/**/*.test.ts"]],
    ]);
  });
});
