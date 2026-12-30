import { describe, expect, it } from "vitest";

interface StrykerConfig {
  disableTypeChecks: unknown;
  thresholds: { high: number; low: number; break: number | null };
  mutate: string[];
}

async function loadStrykerConfig(file = "stryker.config.mjs"): Promise<StrykerConfig> {
  const url = new URL(`../../../${file}`, import.meta.url).href;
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

  it("FR-069-1 the report config is the gate config with break null and disableTypeChecks false", async () => {
    const gate = await loadStrykerConfig();
    const report = await loadStrykerConfig("stryker.report.config.mjs");
    expect(report).toEqual({
      ...gate,
      thresholds: { high: 85, low: 70, break: null },
      disableTypeChecks: false,
    });
    expect(report.thresholds.break).toBeNull();
    expect(report.disableTypeChecks).toBe(false);
  });

  it("FR-069-1 the gate config keeps its 70% break threshold", async () => {
    await loadStrykerConfig("stryker.report.config.mjs");
    const gate = await loadStrykerConfig();
    expect(gate.thresholds).toEqual({ high: 85, low: 70, break: 70 });
  });
});
