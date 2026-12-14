import { describe, expect, it } from "vitest";
import { spacingFix, themeSpacing } from "../../../src/validate/spacing.js";

describe("spacing", () => {
  it("FR-044-3 halfway values round up", () => {
    expect(themeSpacing(10)).toBe(1.5);
    expect(themeSpacing(6)).toBe(1);
    expect(themeSpacing(16)).toBe(2);
    expect(themeSpacing(5)).toBe(0.5);
  });

  it("FR-044-1 fix text for one value, several values and non-multiples of 4", () => {
    expect(spacingFix([16])).toBe(
      "Use theme spacing 2 (for example sx={{ p: 2 }}), which is 16px.",
    );
    expect(spacingFix([8, 16])).toBe("Use theme.spacing(1, 2).");
    expect(spacingFix([5])).toBe(
      "Nearest theme spacing: Use theme spacing 0.5 (for example sx={{ p: 0.5 }}).",
    );
    expect(spacingFix([10, 16])).toBe("Nearest theme spacing: Use theme.spacing(1.5, 2).");
  });
});
