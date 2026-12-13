export type LogLevel = "error" | "warn" | "info" | "debug";

export interface LogStream {
  write(chunk: string): unknown;
}

export interface Logger {
  error(message: string): void;
  warn(message: string): void;
  info(message: string): void;
  debug(message: string): void;
}

const RANK: Record<LogLevel, number> = { error: 0, warn: 1, info: 2, debug: 3 };

// Without a stream, lines go to console.error (stderr). src/index.ts may pass a stream explicitly.
export function createLogger(level: LogLevel, stream?: LogStream): Logger {
  const limit = RANK[level];
  const emit = (lvl: LogLevel, message: string): void => {
    if (RANK[lvl] > limit) return;
    if (stream) stream.write(`design-system-mcp [${lvl}] ${message}\n`);
    else console.error(`design-system-mcp [${lvl}] ${message}`);
  };
  return {
    error: (message) => emit("error", message),
    warn: (message) => emit("warn", message),
    info: (message) => emit("info", message),
    debug: (message) => emit("debug", message),
  };
}
