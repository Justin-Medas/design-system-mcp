import { describe, expect, it } from "vitest";
import { formatCurrency, formatDate, formatPercent } from "../../../example-app/src/format.js";

describe("format", () => {
  it("FR-048-2 currency format", () => {
    expect(formatCurrency(4218.55)).toBe("$4,218.55");
    expect(formatCurrency(-12.5)).toBe("-$12.50");
  });

  it("FR-048-3 dates are formatted in UTC", () => {
    const previous = process.env.TZ;
    process.env.TZ = "America/New_York";
    try {
      expect(formatDate("2026-11-30")).toBe("Nov 30, 2026");
      expect(formatDate("2026-12-01T00:30:00Z")).toBe("Dec 1, 2026");
    } finally {
      process.env.TZ = previous;
    }
  });

  it("formats percentages with two decimals", () => {
    expect(formatPercent(0.0525)).toBe("5.25%");
    expect(formatPercent(-0.1)).toBe("-10.00%");
  });
});
