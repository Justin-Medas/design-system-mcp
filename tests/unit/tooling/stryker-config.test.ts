import { describe, expect, it } from "vitest";

interface StrykerConfig {
  disableTypeChecks: unknown;
  thresholds: { high: number; low: number; break: number | null };
  mutate: string[];
}

async function loadStrykerConfig(): Promise<StrykerConfig> {
  const url = new URL("../../../stryker.config.mjs", import.meta.url).href;
  const mod = (await import(url)) as { default: StrykerConfig };
  return mod.default;
}

describe("stryker config", () => {
  it("FR-070-1 the gate config leaves copied files unchanged and keeps its threshold and scope", async () => {
    const config = await loadStrykerConfig();
    expect(config.disableTypeChecks).toBe(false);
    expect(config.thresholds).toEqual({ high: 85, low: 70, break: 70 });
    expect(config.mutate).toEqual(["src/**/*.ts", "!src/index.ts"]);
  });
});
