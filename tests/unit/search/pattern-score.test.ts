import { describe, expect, it } from "vitest";
import { resolve } from "node:path";
import { loadData } from "../../../src/data/load.js";
import { scorePatterns, type PatternTermSet } from "../../../src/search/pattern-score.js";

const { indexes } = loadData(resolve("tests/fixtures/data"));
const patterns = indexes.patternTerms;

const SIGN_IN = "fixture-sign-in";
const ORDER = "fixture-order-form";
const TABLE = "fixture-data-table";

describe("scorePatterns", () => {
  it("AC-RP-5 phrase form of matchReason", () => {
    expect(scorePatterns("sign in screen", patterns)).toEqual([
      { pattern: SIGN_IN, score: 13, matchReason: 'Matched trigger "sign in"; matching terms: sign.' },
    ]);
    expect(scorePatterns("card with a table of records", patterns)[0]).toEqual({
      pattern: TABLE,
      score: 17,
      matchReason: 'Matched trigger "table of records"; matching terms: card, record, table.',
    });
  });

  it("AC-RP-5 phrase form omits matching terms when none match", () => {
    const termSets = new Map([
      [
        "fixture-view",
        {
          triggers: ["view"],
          T: new Set<string>(),
          K: new Set<string>(),
          X: new Set<string>(),
        },
      ],
    ]);
    expect(scorePatterns("view", termSets)).toEqual([
      { pattern: "fixture-view", score: 10, matchReason: 'Matched trigger "view".' },
    ]);
  });

  it("AC-RP-5 no-phrase form of matchReason", () => {
    expect(scorePatterns("place a stock trade", patterns)).toEqual([
      { pattern: ORDER, score: 5, matchReason: "Matching terms: place, trade." },
    ]);
    expect(scorePatterns("list of recent records", patterns)[0]).toEqual({
      pattern: TABLE,
      score: 6,
      matchReason: "Matching terms: list, record.",
    });
  });

  it("FR-033-1 sign in screen", () => {
    expect(scorePatterns("sign in screen", patterns).map((r) => [r.pattern, r.score])).toEqual([
      [SIGN_IN, 13],
    ]);
  });

  it("FR-033-1 place a stock trade", () => {
    expect(scorePatterns("place a stock trade", patterns).map((r) => [r.pattern, r.score])).toEqual([
      [ORDER, 5],
    ]);
  });

  it("FR-033-1 list of recent records", () => {
    expect(scorePatterns("list of recent records", patterns).map((r) => [r.pattern, r.score])).toEqual([
      [TABLE, 6],
    ]);
  });

  it("FR-033-1 email and password form", () => {
    expect(scorePatterns("email and password form", patterns)).toEqual([
      {
        pattern: SIGN_IN,
        score: 7,
        matchReason: "Matching terms: email, form, password.",
      },
      {
        pattern: ORDER,
        score: 3,
        matchReason: "Matching terms: form.",
      },
    ]);
  });

  it("FR-033-1 card with a table of records", () => {
    expect(scorePatterns("card with a table of records", patterns).map((r) => [r.pattern, r.score])).toEqual([
      [TABLE, 17],
      [SIGN_IN, 1],
    ]);
  });

  it("FR-033-1 card", () => {
    expect(scorePatterns("card", patterns).map((r) => [r.pattern, r.score])).toEqual([
      [TABLE, 1],
      [SIGN_IN, 1],
    ]);
  });

  it("FR-033-1 weather forecast", () => {
    expect(scorePatterns("weather forecast", patterns)).toEqual([]);
  });

  it("FR-033-2 phrase bonus needs whole words", () => {
    expect(scorePatterns("sign in screen", patterns)[0]?.score).toBe(13);
    expect(scorePatterns("signing in", patterns)).toEqual([]);
  });

  it("FR-033-2 K excludes T and X excludes T and K", () => {
    // "login" is a trigger of sign-in: it adds the phrase bonus (10) and scores only as T (3), not as K or X.
    expect(scorePatterns("login", patterns)).toEqual([
      { pattern: SIGN_IN, score: 13, matchReason: 'Matched trigger "login"; matching terms: login.' },
    ]);
    // "password" is a keyword of sign-in and appears in its summary, so it scores only as K (2).
    expect(scorePatterns("password", patterns)).toEqual([
      { pattern: SIGN_IN, score: 2, matchReason: "Matching terms: password." },
    ]);
  });

  it("FR-033-3 ties sort by id", () => {
    expect(scorePatterns("card", patterns).map((r) => r.pattern)).toEqual([TABLE, SIGN_IN]);
  });

  it("FR-033-3 ties sort by id in code-point order whatever the insertion order", () => {
    const tied = (): PatternTermSet => ({
      triggers: [],
      T: new Set(["card"]),
      K: new Set<string>(),
      X: new Set<string>(),
    });
    const reversed = new Map([
      ["b", tied()],
      ["a", tied()],
    ]);
    expect(scorePatterns("card", reversed).map((r) => r.pattern)).toEqual(["a", "b"]);

    const prefix = new Map([
      ["ab", tied()],
      ["a", tied()],
    ]);
    expect(scorePatterns("card", prefix).map((r) => r.pattern)).toEqual(["a", "ab"]);

    const caseOnly = new Map([
      ["a", tied()],
      ["B", tied()],
    ]);
    expect(scorePatterns("card", caseOnly).map((r) => r.pattern)).toEqual(["B", "a"]);
  });
});
