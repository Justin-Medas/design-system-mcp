import { existsSync } from "node:fs";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SANDBOX_TSCONFIG, sandboxCompilerOptions, collectDiagnostics, typecheckFiles } from "../helpers/tsc-sandbox.js";

const valid = `import Button from "@mui/material/Button";
import { Stack } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
export default function Screen() {
  return <Stack><Button variant="contained" startIcon={<AddIcon />}>Go</Button></Stack>;
}
`;
const invalid = `import { Button } from "@mui/material";
export default function Bad() {
  return <Button variant="big" />;
}
`;

describe("tsc sandbox", () => {
  it("FR-006-1 valid MUI module has no diagnostics", async () => {
    const r = await typecheckFiles({ "Screen.tsx": valid });
    expect(r).toEqual({ "Screen.tsx": [] });
  }, 60000);

  it("FR-006-2 diagnostics are attributed to the failing file only", async () => {
    const r = await typecheckFiles({ "Good.tsx": valid, "Bad.tsx": invalid });
    expect(r["Good.tsx"]).toEqual([]);
    const bad = r["Bad.tsx"] ?? [];
    expect(bad.length).toBeGreaterThanOrEqual(1);
    expect(bad[0]?.file).toBe("Bad.tsx");
    expect(bad[0]?.line).toBe(3);
    expect(bad[0]?.column).toBe(18);
    expect(bad[0]?.message).toContain("big");
  }, 60000);

  it("FR-006-3 run folders are unique and removed, options match the sandbox tsconfig", async () => {
    const dirs: string[] = [];
    await typecheckFiles({ "A.tsx": valid }, (d) => dirs.push(d));
    await typecheckFiles({ "A.tsx": valid }, (d) => dirs.push(d));
    expect(dirs).toHaveLength(2);
    expect(dirs[0]).not.toBe(dirs[1]);
    for (const d of dirs) {
      expect(d).toContain(".cache/tsc-sandbox/");
      expect(existsSync(d)).toBe(false);
    }
    const raw = JSON.parse(readFileSync(SANDBOX_TSCONFIG, "utf8")) as { compilerOptions: unknown };
    expect(await sandboxCompilerOptions()).toEqual(raw.compilerOptions);
    expect(raw.compilerOptions).toEqual({
      strict: true,
      jsx: "react-jsx",
      module: "esnext",
      moduleResolution: "bundler",
      noEmit: true,
    });
  }, 60000);

  it("FR-006-4 config errors without a file position throw", () => {
    const out = "error TS5023: Unknown compiler option 'bogus'.\n";
    expect(() => collectDiagnostics(1, out, "", "/x/dir", { "A.tsx": [] })).toThrow(/TS5023/);
  });

  it("FR-006-5 errors in non-input files throw and non-zero exit with no diagnostics throws", () => {
    const out = "dir/Other.ts(1,1): error TS2304: Cannot find name 'x'.\n";
    expect(() => collectDiagnostics(2, out, "", "/x/dir", { "A.tsx": [] })).toThrow(/TS2304/);
    expect(() => collectDiagnostics(1, "", "boom", "/x/dir", { "A.tsx": [] })).toThrow(/boom/);
  });

  it("FR-006-6 clean exit with empty output yields no diagnostics", () => {
    const r = { "A.tsx": [] };
    collectDiagnostics(0, "", "", "/x/dir", r);
    expect(r).toEqual({ "A.tsx": [] });
  });
});
