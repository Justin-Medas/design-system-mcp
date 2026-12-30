import { describe, expect, it } from "vitest";
import {
  caseScore,
  compare,
  formatScore,
  median,
  runScore,
  type Baseline,
  type JudgeScores,
  type RunSummary,
} from "../../../evals/llm/score.js";

const setting = { model: "claude-opus-5-5", effort: "high" };
const builder = { model: "claude-sonnet-5-5", effort: "medium" };
const baseline: Baseline = { average: 4.2, builder, judge: setting };

function scores(components: number, tokens: number, accessibility: number, patternMatch: number, requirements: number): JudgeScores {
  return { components, tokens, accessibility, patternMatch, requirements };
}

function run(overrides: Partial<RunSummary>): RunSummary {
  return {
    models: { builder, judge: setting },
    runScore: 4.2,
    hardFails: [],
    inconclusive: [],
    ...overrides,
  };
}

describe("scoring", () => {
  it("AC-EVAL-2 case score is the mean of per-criterion medians", () => {
    // Medians per criterion over three runs: components 3, tokens 4, accessibility 4, patternMatch 5, requirements 5.
    const runs = [
      scores(1, 4, 2, 5, 5),
      scores(3, 4, 4, 5, 5),
      scores(5, 2, 5, 1, 3),
    ];
    expect(caseScore(runs)).toBe(4.2);
  });

  it("AC-EVAL-2 run score counts hard-failed cases as 0", () => {
    const cases = [
      { hardFailed: false, score: 4 },
      { hardFailed: false, score: 4 },
      { hardFailed: false, score: 4 },
      { hardFailed: false, score: 4 },
      { hardFailed: true, score: 5 },
    ];
    expect(runScore(cases)).toBe(3.2);
  });

  it("FR-060-2 median of an even number of runs", () => {
    expect(median([2, 3, 4, 5])).toBe(3.5);
    expect(median([5, 2, 4, 3])).toBe(3.5);
    expect(median([1, 9, 4])).toBe(4);
    expect(median([7])).toBe(7);
  });

  it("FR-060-2 a score exactly at the limit passes", () => {
    expect(compare(run({ runScore: 3.9 }), baseline)).toEqual({ exitCode: 0, messages: [] });
    expect(compare(run({ runScore: 3.88 }), baseline)).toEqual({
      exitCode: 1,
      messages: ["run score 3.88 is below the limit 3.90"],
    });
    // 2.3 - 0.3 is 1.9999999999999998 in floating point; the limit 2 must still pass.
    expect(compare(run({ runScore: 2 }), { ...baseline, average: 2.3 })).toEqual({ exitCode: 0, messages: [] });
  });

  it("FR-060-2 formats scores with two decimals", () => {
    expect(formatScore(3.5)).toBe("3.50");
    expect(formatScore(3.456)).toBe("3.46");
  });

  it("AC-EVAL-2 compare fails on any hard fail", () => {
    expect(compare(run({ hardFails: ["J-02"] }), baseline)).toEqual({
      exitCode: 1,
      messages: ["hard fail: J-02"],
    });
  });

  it("AC-EVAL-2 compare fails below the baseline average minus 0.3 and passes at it", () => {
    expect(compare(run({ runScore: 3.9 }), baseline).exitCode).toBe(0);
    expect(compare(run({ runScore: 3.88 }), baseline).exitCode).toBe(1);
  });

  it("AC-EVAL-2 compare fails when models or efforts differ from the baseline", () => {
    const otherJudge = { models: { builder, judge: { model: "claude-opus-5-5", effort: "medium" } } };
    expect(compare(run(otherJudge), baseline)).toEqual({
      exitCode: 1,
      messages: ["models or efforts differ from the baseline: re-record the baseline in a spec-change PR"],
    });
    const otherBuilder = { models: { builder: { model: "claude-sonnet-5-5", effort: "low" }, judge: setting } };
    expect(compare(run(otherBuilder), baseline).messages).toEqual([
      "models or efforts differ from the baseline: re-record the baseline in a spec-change PR",
    ]);
  });

  it("AC-EVAL-2 compare fails when only a model differs from the baseline", () => {
    const judgeModelOnly = { models: { builder, judge: { model: "claude-sonnet-5-5", effort: "high" } } };
    expect(compare(run(judgeModelOnly), baseline)).toEqual({
      exitCode: 1,
      messages: ["models or efforts differ from the baseline: re-record the baseline in a spec-change PR"],
    });
    const builderModelOnly = { models: { builder: { model: "claude-haiku-5-5", effort: "medium" }, judge: setting } };
    expect(compare(run(builderModelOnly), baseline)).toEqual({
      exitCode: 1,
      messages: ["models or efforts differ from the baseline: re-record the baseline in a spec-change PR"],
    });
  });

  it("AC-EVAL-2 compare without a baseline fails only on hard fails", () => {
    expect(compare(run({ runScore: 0 }), undefined)).toEqual({
      exitCode: 0,
      messages: ["no baseline file: only hard fails are checked"],
    });
    expect(compare(run({ hardFails: ["J-03"] }), undefined)).toEqual({
      exitCode: 1,
      messages: ["hard fail: J-03", "no baseline file: only hard fails are checked"],
    });
  });

  it("AC-EVAL-2 an inconclusive case exits 2 with the inconclusive message", () => {
    expect(compare(run({ inconclusive: ["J-04"], hardFails: ["J-01"] }), baseline)).toEqual({
      exitCode: 2,
      messages: ["inconclusive: no usable model answer after a retry"],
    });
  });
});
