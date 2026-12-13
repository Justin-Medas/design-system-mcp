import { describe, expect, it, vi } from "vitest";
import { formatCurrency, formatPercent } from "../../../example-app/src/format.js";

describe("format", () => {
  it("FR-048-2 currency format", () => {
    expect(formatCurrency(4218.55)).toBe("$4,218.55");
    expect(formatCurrency(-12.5)).toBe("-$12.50");
  });

  it("FR-048-3 dates are formatted in UTC", async () => {
    const previous = process.env.TZ;
    process.env.TZ = "America/New_York";
    try {
      // Intl.DateTimeFormat fixes its time zone when created, so load the module under New York time.
      expect(new Date("2026-11-30").getDate()).toBe(29);
      vi.resetModules();
      const { formatDate: formatDateInNewYork } = await import("../../../example-app/src/format.js");
      expect(formatDateInNewYork("2026-11-30")).toBe("Nov 30, 2026");
      expect(formatDateInNewYork("2026-12-01T00:30:00Z")).toBe("Dec 1, 2026");
    } finally {
      process.env.TZ = previous;
    }
  });

  it("formats percentages with two decimals", () => {
    expect(formatPercent(0.0525)).toBe("5.25%");
    expect(formatPercent(-0.1)).toBe("-10.00%");
  });
});
