import { expect, it } from "vitest";

// FR-018 CI evidence: deliberate type error. Reverted in the next commit.
const n: number = "not a number";

it("FR-018 evidence typecheck violation", () => {
  expect(n).toBe("not a number");
});
