import { describe, expect, it } from "vitest";
import { gitDiffArgs, mutateChanged, selectMutationFiles } from "../../../scripts/mutate-changed.mjs";

describe("mutate-changed", () => {
  it("AC-CI-2 keeps added and modified src TypeScript files", () => {
    expect(selectMutationFiles("A\tsrc/a.ts\nM\tsrc/tools/b.ts\n")).toEqual(["src/a.ts", "src/tools/b.ts"]);
  });

  it("AC-CI-2 drops src/index.ts, deleted files, tests and non-TypeScript files", () => {
    const input = [
      "M\tsrc/index.ts",
      "D\tsrc/old.ts",
      "M\ttests/unit/a.test.ts",
      "M\tsrc/data/x.json",
      "M\tREADME.md",
      "M\tsrc/view.tsx",
      "A\tsrc/keep.ts",
    ].join("\n");
    expect(selectMutationFiles(input)).toEqual(["src/keep.ts"]);
  });

  it("FR-002-2 skips with the exact message when nothing changed", () => {
    const logs: string[] = [];
    const exitCode = mutateChanged({
      base: "origin/integration",
      gitNameStatus: () => "M\ttests/unit/a.test.ts\n",
      runStryker: () => {
        throw new Error("stryker must not run");
      },
      log: (message) => logs.push(message),
    });
    expect(exitCode).toBe(0);
    expect(logs).toEqual(["No changed source files; mutation testing skipped."]);
  });

  it("FR-002-2 passes the selected files to stryker and returns its exit code", () => {
    const seen: { base?: string; args?: string[] } = {};
    const exitCode = mutateChanged({
      base: "origin/integration",
      gitNameStatus: (base) => {
        seen.base = base;
        return "A\tsrc/a.ts\nM\tsrc/b.ts\nM\tsrc/index.ts\n";
      },
      runStryker: (args) => {
        seen.args = args;
        return 3;
      },
      log: () => {
        throw new Error("nothing to log");
      },
    });
    expect(seen.base).toBe("origin/integration");
    expect(seen.args).toEqual(["run", "--mutate", "src/a.ts,src/b.ts"]);
    expect(exitCode).toBe(3);
  });

  it("AC-CI-2 diffs with --diff-filter=AM and without --no-renames", () => {
    expect(gitDiffArgs("origin/integration")).toEqual([
      "diff",
      "--name-status",
      "--diff-filter=AM",
      "origin/integration...HEAD",
    ]);
  });
});
