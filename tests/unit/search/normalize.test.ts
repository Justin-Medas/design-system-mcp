import { describe, expect, it } from "vitest";
import { normalize, stem, tokenize } from "../../../src/search/normalize.js";

describe("normalize and tokenize", () => {
  it("FR-004-1 normalize examples", () => {
    expect(normalize("Sign-In Screen!")).toBe("sign in screen");
    expect(normalize("Café  P&L")).toBe("cafe p l");
  });

  it("FR-004-2 tokenize drops stopwords and short words and keeps first-appearance order", () => {
    expect(tokenize("Show my recent transactions and rows of transactions")).toEqual([
      "recent",
      "transaction",
      "row",
    ]);
    expect(tokenize("these those I a")).toEqual([]);
    expect(tokenize("x ray chart")).toEqual(["ray", "chart"]);
    expect(tokenize("")).toEqual([]);
  });

  it("FR-004-3 stem rules", () => {
    expect(stem("entries")).toBe("entry");
    expect(stem("transactions")).toBe("transaction");
    expect(stem("rows")).toBe("row");
    expect(stem("ties")).toBe("tie");
    expect(stem("class")).toBe("class");
    expect(stem("status")).toBe("status");
    expect(stem("analysis")).toBe("analysis");
    expect(stem("gas")).toBe("gas");
    expect(stem("issues")).toBe("issue");
  });
});
