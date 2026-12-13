import { describe, expect, it, vi } from "vitest";
import { resolveConfig } from "../../src/config.js";

const MODULE_URL = "file:///pkg/dist/index.js";
const CWD = "/work/project";

describe("config", () => {
  it("AC-SRV-10 absolute DS_MCP_DATA_DIR is used as is", () => {
    const cfg = resolveConfig({ DS_MCP_DATA_DIR: "/opt/ds/data" }, CWD, MODULE_URL);
    expect(cfg.dataDir).toBe("/opt/ds/data");
  });

  it("AC-SRV-10 relative DS_MCP_DATA_DIR resolves against the working directory", () => {
    const cfg = resolveConfig({ DS_MCP_DATA_DIR: "custom/data" }, CWD, MODULE_URL);
    expect(cfg.dataDir).toBe("/work/project/custom/data");
  });

  it("AC-SRV-10 default data dir is the package root data folder", () => {
    const cfg = resolveConfig({}, CWD, MODULE_URL);
    expect(cfg.dataDir).toBe("/pkg/data");
  });

  it("AC-SRV-10 each valid log level is accepted", () => {
    for (const level of ["error", "warn", "info", "debug"] as const) {
      const cfg = resolveConfig({ DS_MCP_LOG_LEVEL: level }, CWD, MODULE_URL);
      expect(cfg.logLevel).toBe(level);
      expect(cfg.warnings).toEqual([]);
    }
  });

  it("AC-SRV-10 log level defaults to warn", () => {
    const cfg = resolveConfig({}, CWD, MODULE_URL);
    expect(cfg.logLevel).toBe("warn");
    expect(cfg.warnings).toEqual([]);
  });

  it("AC-SRV-10 an invalid log level falls back to warn with a warning", () => {
    const cfg = resolveConfig({ DS_MCP_LOG_LEVEL: "verbose" }, CWD, MODULE_URL);
    expect(cfg.logLevel).toBe("warn");
    expect(cfg.warnings).toEqual([
      "invalid DS_MCP_LOG_LEVEL 'verbose'; using warn",
    ]);
  });

  it("FR-003-2 configuration reads only its arguments", () => {
    vi.stubEnv("DS_MCP_LOG_LEVEL", "debug");
    vi.stubEnv("DS_MCP_DATA_DIR", "/from/process");
    try {
      const cfg = resolveConfig({}, CWD, MODULE_URL);
      expect(cfg).toEqual({ dataDir: "/pkg/data", logLevel: "warn", warnings: [] });
    } finally {
      vi.unstubAllEnvs();
    }
    const env = { DS_MCP_LOG_LEVEL: "info", DS_MCP_DATA_DIR: "/only/this" };
    const cfg = resolveConfig(env, CWD, MODULE_URL);
    expect(cfg).toEqual({ dataDir: "/only/this", logLevel: "info", warnings: [] });
  });
});
