import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { loadData } from "../../src/data/load.js";
import { validate } from "../../src/validate/index.js";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

function runNpm(args: string[]) {
  return spawnSync("npm", args, { cwd: repoRoot, encoding: "utf8", stdio: "pipe" });
}

describe("example app", () => {
  it("AC-APP-1 app:build and the workspace typecheck succeed", () => {
    const build = runNpm(["run", "app:build"]);
    expect(build.status).toBe(0);
    expect(existsSync(resolve(repoRoot, "example-app/dist/index.html"))).toBe(true);

    const typecheck = runNpm(["run", "typecheck", "-w", "example-app"]);
    expect(typecheck.status).toBe(0);
  }, 180_000);

  it("FR-047-3 playwright config matches specs/10 §5", async () => {
    const config = (await import("../../example-app/playwright.config.js")).default;
    const project = { name: "chromium", use: { browserName: "chromium", viewport: { width: 1280, height: 800 }, locale: "en-US", timezoneId: "UTC", colorScheme: "light" } };
    expect(config.projects).toEqual([project]);
    expect(config.snapshotPathTemplate).toBe("{testDir}/__screenshots__/{arg}{ext}");
    expect(config.expect?.toHaveScreenshot).toEqual({ animations: "disabled", caret: "hide", maxDiffPixelRatio: 0.001, fullPage: true });
    expect(config.webServer).toEqual({ command: "npm run build && npm run preview", url: "http://localhost:4173" });
  });

  const screensDir = resolve(repoRoot, "example-app/src/screens");
  const screenFiles = readdirSync(screensDir).filter((name) => name.endsWith(".tsx")).sort();
  const data = loadData(resolve(repoRoot, "data"));

  for (const file of screenFiles) {
    it(`AC-APP-5 ${file} has zero validate_code issues`, () => {
      const code = readFileSync(resolve(screensDir, file), "utf8");
      const result = validate(code, data);
      expect(result.issues).toEqual([]);
    });
  }
});
