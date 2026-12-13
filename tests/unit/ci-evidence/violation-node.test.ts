import { expect, it } from "vitest";

// FR-018 CI evidence: passes on Node 26 (.nvmrc, quality job), fails on Node 24 (node-24 job). Reverted in the next commit.
it("FR-018 evidence node-24 violation", () => {
  expect(process.versions.node.split(".")[0]).toBe("26");
});
