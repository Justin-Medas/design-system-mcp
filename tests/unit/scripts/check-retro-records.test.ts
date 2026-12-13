import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { checkRecords, runCli } from "../../../scripts/check-retro-records.mjs";

const fx = (name: string): string =>
  readFileSync(`tests/fixtures/retro/${name}`, "utf8");
const progress = fx("PROGRESS.md");
const taskLog = fx("task-log.md");

describe("checkRecords", () => {
  it("complete fixture has no gaps", () => {
    expect(checkRecords({ progress, taskLog })).toEqual([]);
  });

  it("AC-RT-5 reports a merged task with no task-log row", () => {
    const log = taskLog.replace(/^\| FR-001 .*\n/m, "");
    expect(checkRecords({ progress, taskLog: log })).toEqual([
      { id: "FR-001", message: "no task-log row" },
    ]);
  });

  it("AC-RT-5 reports a merged task with no ledger row", () => {
    const p = progress.replace(/^\| FR-001 \| #1 \| haiku.*\n/m, "");
    expect(checkRecords({ progress: p, taskLog })).toEqual([
      { id: "FR-001", message: "no ledger row" },
    ]);
  });

  it("AC-RT-5 reports a task-log row for a task that is not merged", () => {
    const log = taskLog.replace(
      "\n## Rework",
      "| FR-004 | #4 | haiku | opus | 1 |\n\n## Rework",
    );
    expect(checkRecords({ progress, taskLog: log })).toEqual([
      {
        id: "FR-004",
        message: "task-log row for a task that is not merged or provisional",
      },
    ]);
  });

  it("AC-RT-5 reports 2 or more rounds with no rework notes", () => {
    const log = taskLog.replace("- [spec-match] something to fix\n", "");
    expect(checkRecords({ progress, taskLog: log })).toEqual([
      { id: "FR-002", message: "2 or more rounds but no rework notes" },
    ]);
  });

  it("AC-RT-5 reports a blank cell", () => {
    const log = taskLog.replace("| FR-001 | #1 | haiku", "| FR-001 |  | haiku");
    expect(checkRecords({ progress, taskLog: log })).toEqual([
      { id: "FR-001", message: "blank cell 2 in task-log row" },
    ]);
    const p = progress.replace(
      "| FR-001 | #1 | haiku | 1 |",
      "| FR-001 | #1 | haiku |  |",
    );
    expect(checkRecords({ progress: p, taskLog })).toEqual([
      { id: "FR-001", message: "blank cell 4 in ledger row" },
    ]);
  });

  it("FR-066-1 n/a rounds need no rework notes", () => {
    // FR-003 has n/a rounds, no notes, and a task-log row: no gaps.
    expect(checkRecords({ progress, taskLog })).toEqual([]);
    const log = taskLog.replace(/^\| FR-003 .*\n/m, "");
    expect(checkRecords({ progress, taskLog: log })).toEqual([
      { id: "FR-003", message: "no task-log row" },
    ]);
  });

  it("FR-066-2 unfinished tasks need no records", () => {
    // FR-004 (todo) and FR-005 (in-review) have no rows and no gaps.
    expect(
      checkRecords({ progress, taskLog }).filter((g) =>
        ["FR-004", "FR-005"].includes(g.id),
      ),
    ).toEqual([]);
    for (const st of ["in-progress", "blocked"]) {
      const p = progress.replace("| todo |", `| ${st} |`);
      expect(checkRecords({ progress: p, taskLog })).toEqual([]);
    }
  });
});

describe("retro:check CLI", () => {
  it("AC-RT-6 complete fixture prints nothing and exits 0", () => {
    const r = runCli([
      "--progress",
      "tests/fixtures/retro/PROGRESS.md",
      "--task-log",
      "tests/fixtures/retro/task-log.md",
    ]);
    expect(r).toEqual({ code: 0, stdout: "", stderr: "" });
  });

  it("AC-RT-6 incomplete fixture prints sorted gaps and exits 1", () => {
    const args = [
      "--progress",
      "tests/fixtures/retro/PROGRESS-incomplete.md",
      "--task-log",
      "tests/fixtures/retro/task-log-incomplete.md",
    ];
    const r = runCli(args);
    expect(r.code).toBe(1);
    expect(r.stdout).toBe(
      [
        "FR-001: no task-log row",
        "FR-002: 2 or more rounds but no rework notes",
        "FR-003: blank cell 5 in task-log row",
        "FR-003: no ledger row",
        "FR-004: task-log row for a task that is not merged or provisional",
        "",
      ].join("\n"),
    );
    expect(runCli(args)).toEqual(r);
    const out = (() => {
      try {
        execFileSync("node", ["scripts/check-retro-records.mjs", ...args]);
        return null;
      } catch (e) {
        return e as { status: number; stdout: Buffer };
      }
    })();
    expect(out?.status).toBe(1);
    expect(out?.stdout.toString()).toBe(r.stdout);
  });

  it("reports unreadable files on stderr with exit 1", () => {
    const r = runCli(["--progress", "/nonexistent/x"]);
    expect(r.code).toBe(1);
    expect(r.stderr).toContain("ENOENT");
  });
});
