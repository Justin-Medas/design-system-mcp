import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

interface Pkg {
  type: string; private: boolean; bin: Record<string, string>; files: string[];
  engines: Record<string, string>; scripts: Record<string, string>;
  dependencies: Record<string, string>; devDependencies: Record<string, string>;
  workspaces?: unknown;
}

describe("package.json", () => {
  it("FR-001-4 package.json fields, exact versions and scripts", () => {
    const pkg = JSON.parse(readFileSync("package.json", "utf8")) as Pkg;
    expect(pkg.type).toBe("module");
    expect(pkg.private).toBe(true);
    expect(pkg.bin).toEqual({ "design-system-mcp": "dist/index.js" });
    expect(pkg.files).toEqual(["dist", "data", "schemas", "README.md", "LICENSE"]);
    expect(pkg.engines).toEqual({ node: ">=24" });
    expect(pkg.workspaces).toEqual(["example-app"]);
    expect(Object.keys(pkg.dependencies).sort()).toEqual(
      ["@babel/parser", "@babel/types", "@modelcontextprotocol/sdk", "zod"],
    );
    for (const v of [...Object.values(pkg.dependencies), ...Object.values(pkg.devDependencies)]) {
      expect(v).toMatch(/^\d+\.\d+\.\d+$/);
    }
    expect(Object.keys(pkg.devDependencies).sort()).toEqual([
      "@anthropic-ai/sdk", "@emotion/react", "@emotion/styled", "@mui/icons-material", "@mui/material",
      "@stryker-mutator/core", "@stryker-mutator/vitest-runner", "@types/node",
      "@types/react", "@types/react-dom", "eslint", "fast-check", "react", "react-dom",
      "tsx", "typescript", "typescript-eslint", "vitest",
    ]);
    expect(pkg.scripts).toEqual({
      build: "tsc -p tsconfig.build.json",
      typecheck: "tsc -p tsconfig.json --noEmit && npm run typecheck -w example-app --if-present",
      lint: "eslint .",
      test: "npm run build && vitest run",
      "test:unit": "vitest run --project unit",
      "test:contract": "npm run build && vitest run --project contract",
      "test:data": "vitest run --project data",
      schemas: "tsx scripts/generate-schemas.ts",
      "schemas:check": "tsx scripts/generate-schemas.ts --check",
      snapshot: "tsx scripts/generate-snapshot.ts",
      "snapshot:check": "tsx scripts/generate-snapshot.ts --check",
      check: "npm run lint && npm run typecheck && npm run schemas:check && npm test",
      "test:evals": "vitest run --project evals",
      "eval:llm": "npm run build && tsx evals/llm/run.ts",
      "mutate:changed": "node scripts/mutate-changed.mjs",
      "mutate:all": "stryker run",
      "guard:baselines": "node scripts/check-baseline-guard.mjs",
      "routing:score": "node scripts/routing-score.mjs",
      "retro:check": "node scripts/check-retro-records.mjs",
      "routing:report": "node scripts/routing-report.mjs",
      "audit:prod": "npm audit --omit=dev --audit-level=high",
      "app:dev": "npm run dev -w example-app",
      "app:build": "npm run build -w example-app",
      "test:visual": "npm run test:visual -w example-app",
      "test:visual:docker": "docker run --rm --ipc=host -v \"$PWD\":/work -v /work/node_modules -w /work mcr.microsoft.com/playwright:v1.66.1-noble sh -c \"npm ci && npm run test:visual\"",
    });
  });
});
