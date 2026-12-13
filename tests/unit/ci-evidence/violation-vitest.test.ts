import { expect, it } from "vitest";

// FR-018 CI evidence: deliberate failing test. Reverted in the next commit.
it("FR-018 evidence vitest violation", () => {
  expect(1).toBe(2);
});
