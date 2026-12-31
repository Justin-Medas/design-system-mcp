import { mkdtempSync, writeFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { it, expect } from "vitest";

// Each script run starts a new process, which can pass Vitest's 5 s default on a busy CI machine.
const SLOW_TEST_MS = 60_000;

const run = (...args: string[]) =>
  spawnSync("npx", ["tsx", "scripts/generate-schemas.ts", ...args], { encoding: "utf8" });

it("FR-005-4 check mode exits 1 and names a stale schema file", () => {
  const dir = mkdtempSync(join(tmpdir(), "schemas-"));
  expect(run("--dir", dir).status).toBe(0);
  expect(readdirSync(dir).sort()).toEqual([
    "components.schema.json",
    "curation.schema.json",
    "pattern.schema.json",
    "token-usage.schema.json",
    "tokens.schema.json",
  ]);
  writeFileSync(join(dir, "tokens.schema.json"), "{}\n");
  const r = run("--check", "--dir", dir);
  expect(r.status).toBe(1);
  expect(r.stderr).toBe("Stale or missing schema files: tokens.schema.json\n");
  const missing = run("--check", "--dir", join(dir, "nope"));
  expect(missing.status).toBe(1);
  expect(missing.stderr).toContain("components.schema.json");
}, SLOW_TEST_MS);

it("FR-005-4 check mode exits 0 when schemas match", () => {
  const dir = mkdtempSync(join(tmpdir(), "schemas-"));
  run("--dir", dir);
  const r = run("--check", "--dir", dir);
  expect(r.status).toBe(0);
  expect(r.stderr).toBe("");
  expect(run("--check").status).toBe(0);
}, SLOW_TEST_MS);
