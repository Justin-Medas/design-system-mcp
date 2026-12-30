import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

const FIXTURES = join(process.cwd(), "tests/fixtures/curation");
let out = "";

function run(fixture: string) {
  out = mkdtempSync(join(tmpdir(), "fr028-"));
  const outDir = join(out, "data");
  const r = spawnSync(
    "npx",
    ["tsx", "scripts/generate-snapshot.ts", "--out", outDir, "--curation", join(FIXTURES, fixture)],
    { cwd: process.cwd(), encoding: "utf8" },
  );
  return { status: r.status, stderr: r.stderr, outDir };
}

afterEach(() => {
  if (out) rmSync(out, { recursive: true, force: true });
});

describe("generate-snapshot", () => {
  it("AC-GEN-4 a curated name MUI does not export exits 1 with the message and writes nothing", () => {
    const r = run("unknown-component");
    expect(r.status).toBe(1);
    expect(r.stderr.trim().split("\n")).toEqual([
      "curation/components.json: 'NotARealComponent' is not exported by @mui/material 9.6.0.",
    ]);
    expect(existsSync(r.outDir)).toBe(false);
  }, 120000);

  it("AC-GEN-6 a token-usage file missing a rule exits 1 and lists every unmatched path", () => {
    const r = run("missing-rule");
    expect(r.status).toBe(1);
    const lines = r.stderr.trim().split("\n");
    const paths = ["breakpoints.values.lg", "breakpoints.values.md", "breakpoints.values.sm", "breakpoints.values.xl", "breakpoints.values.xs", "shape.borderRadius"];
    expect(lines).toEqual(
      ["dark", "light"].flatMap((mode) => paths.map((p) => `${mode}: no token-usage rule matches ${p}`)).sort(),
    );
    expect(existsSync(r.outDir)).toBe(false);
  }, 120000);
});
