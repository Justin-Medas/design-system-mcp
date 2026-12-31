import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  buildReport,
  formatReport,
  runCli,
} from "../../../scripts/routing-report.mjs";

const fixture = (name: string): string =>
  readFileSync(`tests/fixtures/routing/${name}.md`, "utf8");

function ledger(rows: string[]): string {
  return [
    "## Routing Ledger",
    "",
    "| ID | PR | Builder | Score | Rounds | Needs human | Source |",
    "|----|----|---------|-------|--------|-------------|--------|",
    ...rows,
    "",
  ].join("\n");
}

function rows(
  n: number,
  score: number,
  rounds: number[],
  source = "routed",
  human = "no",
): string[] {
  const builder = score >= 5 ? "sonnet" : "haiku";
  return Array.from(
    { length: n },
    (_, i) =>
      `| FR-${i} | #${i} | ${builder} | ${score} | ${rounds[i % rounds.length]} | ${human} | ${source} |`,
  );
}

describe("routing-report group membership", () => {
  it("AC-RT-3 does not count a haiku-built score 5 routed row in the Sonnet group", () => {
    const r = buildReport(
      ledger(["| FR-1 | #1 | haiku | 5 | 1 | no | routed |"]),
    );
    expect(r.groups.sonnet.tasks).toBe(0);
    expect(r.groups.haiku.tasks).toBe(0);
  });

  it("AC-RT-3 baseline uses only haiku-built backfill rows", () => {
    const r = buildReport(
      ledger([
        "| FR-1 | #1 | haiku | 2 | 2 | no | backfill |",
        "| FR-2 | #2 | sonnet | 2 | 6 | no | backfill |",
        "| FR-3 | #3 | haiku | 6 | 3 | no | backfill |",
        "| FR-4 | #4 | sonnet | 6 | 9 | no | backfill |",
      ]),
    );
    expect(r.backfill.haiku).toEqual({ tasks: 1, avgRounds: 2, needsHuman: 0 });
    expect(r.backfill.sonnet).toEqual({
      tasks: 1,
      avgRounds: 3,
      needsHuman: 0,
    });
  });

  it("AC-RT-3 real ledger baseline is 17 at 1.82 and 4 at 2.50", () => {
    const out = formatReport(buildReport(readFileSync("PROGRESS.md", "utf8")));
    expect(out).toMatch(/\| 17 \| 1\.82 \|/);
    expect(out).toMatch(/\| 4 \| 2\.50 \|/);
  });
});

describe("routing-report", () => {
  it("AC-RT-3 reports insufficient-data below the minimum", () => {
    const r = buildReport(ledger([...rows(3, 6, [5]), ...rows(7, 2, [5])]));
    expect(r.groups.sonnet).toEqual({
      tasks: 3,
      avgRounds: 5,
      needsHuman: 0,
      verdict: "insufficient-data",
    });
    expect(r.groups.haiku).toEqual({
      tasks: 7,
      avgRounds: 5,
      needsHuman: 0,
      verdict: "insufficient-data",
    });
  });

  it("AC-RT-3 keeps at exactly the average limit", () => {
    const r = buildReport(
      ledger([...rows(4, 6, [2]), ...rows(10, 2, [2, 3, 2, 3, 2])]),
    );
    expect(r.groups.sonnet.verdict).toBe("keep");
    expect(r.groups.sonnet.avgRounds).toBe(2);
    expect(r.groups.haiku.avgRounds).toBe(2.4);
    expect(r.groups.haiku.verdict).toBe("keep");
    expect(
      buildReport(ledger(rows(8, 2, [1, 2, 3, 2]))).groups.haiku.verdict,
    ).toBe("keep");
  });

  it("AC-RT-3 adjusts just over the limit", () => {
    const sonnet = buildReport(
      ledger([
        ...rows(3, 6, [2]),
        "| FR-9 | #9 | sonnet | 6 | 3 | no | routed |",
      ]),
    );
    expect(sonnet.groups.sonnet).toEqual({
      tasks: 4,
      avgRounds: 2.25,
      needsHuman: 0,
      verdict: "adjust",
    });
    const haiku = buildReport(
      ledger([
        ...rows(10, 2, [2, 3, 2, 3, 2]),
        "| FR-9 | #9 | haiku | 2 | 3 | no | routed |",
      ]),
    );
    expect(haiku.groups.haiku.tasks).toBe(11);
    expect(haiku.groups.haiku.verdict).toBe("adjust");
  });

  it("AC-RT-3 keeps at exactly one needs-human row in three", () => {
    const r = buildReport(
      ledger([
        ...rows(4, 6, [1]),
        ...rows(2, 6, [1], "routed", "yes"),
        ...rows(6, 2, [1]),
        ...rows(3, 2, [1], "routed", "yes"),
      ]),
    );
    expect(r.groups.sonnet).toEqual({
      tasks: 6,
      avgRounds: 1,
      needsHuman: 2,
      verdict: "keep",
    });
    expect(r.groups.haiku).toEqual({
      tasks: 9,
      avgRounds: 1,
      needsHuman: 3,
      verdict: "keep",
    });
  });

  it("AC-RT-3 adjusts just over one needs-human row in three", () => {
    const r = buildReport(
      ledger([
        ...rows(3, 6, [1]),
        ...rows(2, 6, [1], "routed", "yes"),
        ...rows(5, 2, [1]),
        ...rows(3, 2, [1], "routed", "yes"),
      ]),
    );
    expect(r.groups.sonnet).toEqual({
      tasks: 5,
      avgRounds: 1,
      needsHuman: 2,
      verdict: "adjust",
    });
    expect(r.groups.haiku).toEqual({
      tasks: 8,
      avgRounds: 1,
      needsHuman: 3,
      verdict: "adjust",
    });
  });

  it("AC-RT-3 ignores backfill rows in verdicts and shows them as the baseline", () => {
    const r = buildReport(fixture("ledger-valid"));
    expect(r.groups.sonnet).toEqual({
      tasks: 0,
      avgRounds: null,
      needsHuman: 0,
      verdict: "insufficient-data",
    });
    expect(r.groups.haiku).toEqual({
      tasks: 2,
      avgRounds: 1.5,
      needsHuman: 1,
      verdict: "insufficient-data",
    });
    expect(r.backfill.sonnet).toEqual({
      tasks: 1,
      avgRounds: 3,
      needsHuman: 0,
    });
    expect(r.backfill.haiku).toEqual({
      tasks: 1,
      avgRounds: 2,
      needsHuman: 0,
    });
    const many = buildReport(
      ledger([
        ...rows(20, 6, [9], "backfill", "yes"),
        ...rows(20, 2, [9], "backfill"),
      ]),
    );
    expect(many.groups.sonnet.verdict).toBe("insufficient-data");
    expect(many.groups.haiku.tasks).toBe(0);
  });

  it("FR-065-2 rejects a malformed ledger with the line number", () => {
    expect(() => buildReport(fixture("ledger-malformed"))).toThrow(
      /^PROGRESS.md line 8: malformed ledger row/,
    );
    expect(() => buildReport(fixture("ledger-bad-builder"))).toThrow(
      'PROGRESS.md line 8: unknown Builder "opus"',
    );
    expect(() => buildReport(fixture("ledger-no-section"))).toThrow(
      'missing "Routing Ledger" section',
    );
    expect(() => buildReport("## Routing Ledger\n\nno table\n")).toThrow(
      "line 1: Routing Ledger has no table",
    );
    const bad = (cell: string, col: number): string => {
      const cells = ["FR-1", "#1", "haiku", "2", "1", "no", "routed"];
      cells[col] = cell;
      return ledger([`| ${cells.join(" | ")} |`]);
    };
    expect(() => buildReport(bad("11", 3))).toThrow(
      'line 5: malformed Score "11"',
    );
    expect(() => buildReport(bad("0", 3))).toThrow('malformed Score "0"');
    expect(() => buildReport(bad("x", 4))).toThrow('malformed Rounds "x"');
    expect(() => buildReport(bad("maybe", 5))).toThrow(
      'malformed Needs human "maybe"',
    );
    expect(() => buildReport(bad("other", 6))).toThrow(
      'unknown Source "other"',
    );
    const r = spawnSync(
      "node",
      [
        "scripts/routing-report.mjs",
        "tests/fixtures/routing/ledger-bad-builder.md",
      ],
      {
        encoding: "utf8",
      },
    );
    expect(r.status).toBe(1);
    expect(r.stdout).toBe("");
    expect(r.stderr).toBe('PROGRESS.md line 8: unknown Builder "opus"\n');
  });

  it("FR-065-3 leaves n/a rounds out of counts and averages", () => {
    const r = buildReport(
      ledger([
        "| FR-1 | #1 | haiku | 2 | 4 | no | routed |",
        "| FR-2 | #2 | haiku | 2 | n/a | no | routed |",
      ]),
    );
    expect(r.groups.haiku).toMatchObject({ tasks: 1, avgRounds: 4 });
    const b = buildReport(
      ledger([
        "| FR-1 | #1 | haiku | 2 | 4 | no | backfill |",
        "| FR-2 | #2 | haiku | 2 | n/a | no | backfill |",
      ]),
    );
    expect(b.backfill.haiku).toEqual({ tasks: 1, avgRounds: 4, needsHuman: 0 });
  });

  it("AC-RT-4 prints the same report twice", () => {
    const text = fixture("ledger-valid");
    const expected = [
      "| Group | Tasks | Avg rounds | Needs human | Verdict | Baseline tasks | Baseline avg rounds |",
      "|---|---|---|---|---|---|---|",
      "| Score 5 to 10 (Sonnet) | 0 | n/a | 0 | insufficient-data | 1 | 3.00 |",
      "| Score 1 to 4 (Haiku) | 2 | 1.50 | 1 | insufficient-data | 1 | 2.00 |",
      "",
    ].join("\n");
    expect(formatReport(buildReport(text))).toBe(expected);
    expect(runCli(["x"], () => text)).toEqual({
      code: 0,
      stdout: expected,
      stderr: "",
    });
    const cli = (): string =>
      execFileSync(
        "node",
        [
          "scripts/routing-report.mjs",
          "tests/fixtures/routing/ledger-valid.md",
        ],
        { encoding: "utf8" },
      );
    expect(cli()).toBe(expected);
    expect(cli()).toBe(cli());
  });

  it("AC-RT-4 reads PROGRESS.md by default", () => {
    let seen = "";
    runCli([], (p) => {
      seen = p;
      return fixture("ledger-valid");
    });
    expect(seen).toBe("PROGRESS.md");
  });
});
