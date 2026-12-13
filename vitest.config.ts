import { defineConfig } from "vitest/config";

const project = (name: string) => ({
  test: { name, include: [`tests/${name}/**/*.test.ts`] },
});

// With STRYKER=1 (set by scripts/mutate-changed.mjs) only the unit tests and
// the in-memory contract tests run, so mutation testing stays fast.
export function projectsFor(stryker: boolean) {
  if (stryker) {
    return [project("unit"), { test: { name: "contract", include: ["tests/contract/**/*.memory.test.ts"] } }];
  }
  return [project("unit"), project("contract"), project("data"), project("evals")];
}

export default defineConfig({
  test: {
    passWithNoTests: true,
    projects: projectsFor(process.env.STRYKER === "1"),
  },
});
