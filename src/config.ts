import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { LogLevel } from "./logger.js";

export interface Config {
  dataDir: string;
  logLevel: LogLevel;
  warnings: string[];
}

const LEVELS: readonly LogLevel[] = ["error", "warn", "info", "debug"];

// Pure: decides only from its arguments. src/index.ts passes process.env, process.cwd()
// and import.meta.url.
export function resolveConfig(
  env: Readonly<Record<string, string | undefined>>,
  cwd: string,
  moduleUrl: string,
): Config {
  const warnings: string[] = [];
  const packageRoot = resolve(dirname(fileURLToPath(moduleUrl)), "..");
  const dataDir = env.DS_MCP_DATA_DIR
    ? resolve(cwd, env.DS_MCP_DATA_DIR)
    : resolve(packageRoot, "data");

  const raw = env.DS_MCP_LOG_LEVEL;
  let logLevel: LogLevel = "warn";
  if (raw !== undefined) {
    const match = LEVELS.find((l) => l === raw);
    if (match) logLevel = match;
    else warnings.push(`invalid DS_MCP_LOG_LEVEL '${raw}'; using warn`);
  }
  return { dataDir, logLevel, warnings };
}
