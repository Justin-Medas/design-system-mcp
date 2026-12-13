import { defineConfig } from "vitest/config";

const project = (name: string) => ({
  test: { name, include: [`tests/${name}/**/*.test.ts`] },
});

export default defineConfig({
  test: {
    passWithNoTests: true,
    projects: [project("unit"), project("contract"), project("data"), project("evals")],
  },
});
