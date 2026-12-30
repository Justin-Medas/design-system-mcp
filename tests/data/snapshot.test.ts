import { spawnSync } from "node:child_process";
import { expect, it } from "vitest";

it("AC-GEN-1 regenerating the snapshot is byte-identical", () => {
  const r = spawnSync("npx", ["tsx", "scripts/generate-snapshot.ts", "--check"], { encoding: "utf8" });
  expect({ status: r.status, stderr: r.stderr }).toEqual({ status: 0, stderr: "" });
}, 180000);
