import { expect, it } from "vitest";

// FR-018 CI evidence: deliberate lint violation (eqeqeq). Reverted in the next commit.
const same = (a: number, b: number) => a == b;

it("FR-018 evidence lint violation", () => {
  expect(1).toBe(1);
});
