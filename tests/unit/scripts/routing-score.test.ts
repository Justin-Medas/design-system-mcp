import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { runCli, scoreRequirement } from "../../../scripts/routing-score.mjs";

const fixture = (name: string): string =>
  readFileSync(`tests/fixtures/routing/${name}.md`, "utf8");

interface Opts {
  review?: string;
  bullets?: string[];
  refs?: string;
  criteria?: string[];
  size?: string;
}

function req(o: Opts = {}): string {
  const bullets = o.bullets ?? ["`src/a.ts`: x"];
  return [
    "# FR-999: t",
    "## Spec references",
    o.refs ?? "- specs/04 §2",
    "## Scope",
    "Create:",
    ...bullets,
    "",
    "Out of scope:",
    "- `scripts/ignored.ts`: no",
    "## Acceptance criteria",
    ...(o.criteria ?? ["- **AC-X-1**: a"]),
    "## Review",
    o.review ?? "agent",
    "## Size",
    o.size ?? "100",
  ].join("\n");
}

const files = (n: number): string[] =>
  Array.from({ length: n }, (_, i) => `- \`src/f${i}.ts\`: x`);
const acs = (n: number): string[] =>
  Array.from({ length: n }, (_, i) => `- **AC-X-${i}**: a`);
const score = (o: Opts): number => scoreRequirement(req(o)).score;

describe("routing-score", () => {
  it("AC-RT-1 scores the six baseline fixtures", () => {
    const expected: Record<string, [number, string]> = {
      "FR-003": [1, "haiku"],
      "FR-004": [2, "haiku"],
      "FR-034": [4, "haiku"],
      "FR-049": [4, "haiku"],
      "FR-018": [5, "sonnet"],
      "FR-019": [5, "sonnet"],
    };
    for (const [name, [s, b]] of Object.entries(expected)) {
      expect(scoreRequirement(fixture(name)), name).toEqual({
        score: s,
        builder: b,
      });
    }
  });

  it("AC-RT-2 each signal adds its points at its boundary", () => {
    expect(score({})).toBe(1);
    // Files
    expect(score({ bullets: files(3) })).toBe(1);
    expect(score({ bullets: files(4) })).toBe(2);
    expect(score({ bullets: files(6) })).toBe(2);
    expect(score({ bullets: files(7) })).toBe(3);
    // Refs
    expect(score({ refs: "- specs/01\n- specs/02\n- specs/03" })).toBe(1);
    expect(
      score({ refs: "- specs/01\n- specs/02\n- specs/03 §1 and specs/03 §2" }),
    ).toBe(2);
    // Size
    expect(score({ size: "200" })).toBe(1);
    expect(score({ size: "201" })).toBe(2);
    // ACs
    expect(score({ criteria: acs(5) })).toBe(1);
    expect(score({ criteria: acs(6) })).toBe(2);
    expect(score({ criteria: ["- **FR-1-1**: a", ...acs(4)] })).toBe(1);
    expect(score({ criteria: ["- **FR-1-1**: a", ...acs(5)] })).toBe(2);
    // Gated
    expect(score({ review: "human" })).toBe(4);
    for (const path of [
      ".github/x.yml",
      ".claude/x.md",
      "scripts/x.mjs",
      "specs/x.md",
      "CLAUDE.md",
    ]) {
      expect(score({ bullets: [`- \`${path}\`: x`] }), path).toBe(4);
    }
    expect(score({ bullets: ["- `src/scripts/x.ts`: x"] })).toBe(1);
    // Extends
    expect(score({ criteria: ["- **AC-X-1**: Extends the thing"] })).toBe(2);
    expect(score({ criteria: ["- **AC-X-1**: EXTENDS the thing"] })).toBe(2);
    expect(score({ criteria: ["- **AC-X-1**: a", "continued extends"] })).toBe(
      2,
    );
  });

  it("AC-RT-2 builder changes between scores 4 and 5", () => {
    const four = req({ review: "human", size: "250" });
    expect(scoreRequirement(four)).toEqual({ score: 5, builder: "sonnet" });
    expect(scoreRequirement(req({ review: "human" }))).toEqual({
      score: 4,
      builder: "haiku",
    });
  });

  it("FR-065-1 routes scores of 5 or more to sonnet", () => {
    const max = req({
      review: "human",
      bullets: files(7),
      refs: "- specs/01\n- specs/02\n- specs/03\n- specs/04",
      criteria: ["- **AC-X-0**: extends", ...acs(5)],
      size: "300",
    });
    expect(scoreRequirement(max)).toEqual({ score: 10, builder: "sonnet" });
  });

  it("FR-065-4 counts only Scope bullets, each once", () => {
    const bullets = [
      "- `src/a.ts` and `src/b.ts`: two paths, one bullet",
      "  - `src/indented.ts`: not a bullet",
      "- plain text `src/c.ts`: not a bullet",
      "- `src/d.ts`: x",
      "- `src/e.ts`: x",
    ];
    expect(score({ bullets })).toBe(1);
    expect(score({ bullets: [...bullets, "- `src/f.ts`: x"] })).toBe(2);
  });

  it("FR-065-4 gates only on the first backticked text of a Scope bullet", () => {
    expect(score({ bullets: ["- `src/a.ts`: see `.github/x.yml`"] })).toBe(1);
    expect(score({ bullets: ["- plain `.github/x.yml`: no"] })).toBe(1);
    expect(score({ bullets: ["  - `.github/x.yml`: no"] })).toBe(1);
    expect(
      score({ bullets: ["- `src/a.ts`: x", "Out of scope `.github/x`"] }),
    ).toBe(1);
    expect(score({ bullets: ["- `.github/x.yml`: yes"] })).toBe(4);
  });

  it("FR-065-4 reads Extends and the Size number from free text", () => {
    expect(score({ size: "~260 changed lines." })).toBe(2);
    expect(score({ size: "~150 changed lines, up to 900." })).toBe(1);
    const text = req({
      criteria: ["- **AC-X-1**: a", "", "Extends nothing here, extends later."],
    });
    expect(scoreRequirement(text).score).toBe(2);
    // "extends" outside the Acceptance criteria section does not count.
    expect(score({ refs: "- specs/04 extends" })).toBe(1);
  });

  it("AC-RT-4 prints the same output twice", () => {
    const read = (): string => fixture("FR-018");
    const a = runCli(["x"], read);
    const b = runCli(["x"], read);
    expect(a).toEqual({
      code: 0,
      stdout: '{"score":5,"builder":"sonnet"}\n',
      stderr: "",
    });
    expect(b).toEqual(a);
    const cli = (): string =>
      execFileSync(
        "node",
        ["scripts/routing-score.mjs", "tests/fixtures/routing/FR-018.md"],
        { encoding: "utf8" },
      );
    expect(cli()).toBe('{"score":5,"builder":"sonnet"}\n');
    expect(cli()).toBe(cli());
  });

  it("AC-RT-4 reports a usage error and unreadable files on stderr", () => {
    expect(runCli([])).toEqual({
      code: 1,
      stdout: "",
      stderr: "usage: routing-score <requirement-file>\n",
    });
    const r = runCli(["nope.md"], () => {
      throw new Error("boom");
    });
    expect(r).toEqual({ code: 1, stdout: "", stderr: "boom\n" });
  });
});
