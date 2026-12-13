#!/usr/bin/env node
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { resolveConfig } from "./config.js";
import { DataLoadError, loadData, type DataSet } from "./data/load.js";
import { createLogger } from "./logger.js";
import { createServer } from "./server.js";

// specs/04 §4: the only module that touches process (env, stdio, exit code).

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

// Writes one line per data problem to stderr and exits 1. Nothing goes to stdout.
function failData(error: unknown, dataDir: string): never {
  if (error instanceof DataLoadError) {
    for (const problem of error.problems) {
      process.stderr.write(
        `design-system-mcp: data error in ${problem.file}: ${problem.path}: ${problem.message}\n`,
      );
    }
  } else {
    process.stderr.write(`design-system-mcp: data error in ${dataDir}: : ${errorMessage(error)}\n`);
  }
  process.exit(1);
}

function main(): void {
  const config = resolveConfig(process.env, process.cwd(), import.meta.url);
  const logger = createLogger(config.logLevel);
  for (const warning of config.warnings) {
    logger.warn(warning);
  }

  let data: DataSet;
  try {
    data = loadData(config.dataDir);
  } catch (error) {
    failData(error, config.dataDir);
  }

  const server = createServer({ data, logger });
  const transport = new StdioServerTransport();

  let shuttingDown = false;
  const shutdown = (): void => {
    if (shuttingDown) return;
    shuttingDown = true;
    server
      .close()
      .catch((error: unknown) => logger.error(`shutdown failed: ${errorMessage(error)}`))
      .finally(() => process.exit(0));
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
  process.stdin.on("end", shutdown);
  process.stdin.on("close", shutdown);

  // Last line of defense (specs/04 §4): log and keep serving.
  process.on("unhandledRejection", (reason) => {
    logger.error(`unhandled rejection: ${errorMessage(reason)}`);
  });
  process.on("uncaughtException", (error) => {
    logger.error(`uncaught exception: ${errorMessage(error)}`);
  });

  server
    .connect(transport)
    .then(() => {
      const { components, patterns } = data;
      logger.info(
        `ready (${components.components.length} components, ${patterns.length} patterns, MUI ${components.meta.muiVersion})`,
      );
    })
    .catch((error: unknown) => {
      logger.error(`failed to connect stdio transport: ${errorMessage(error)}`);
      process.exit(1);
    });
}

main();
