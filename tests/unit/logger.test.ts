import { afterEach, describe, expect, it, vi } from "vitest";
import { createLogger } from "../../src/logger.js";

function capture(): { chunks: string[]; stream: { write(chunk: string): unknown } } {
  const chunks: string[] = [];
  return { chunks, stream: { write: (chunk: string) => chunks.push(chunk) } };
}

describe("logger", () => {
  it("FR-003-1 lines have the exact format and respect the level", () => {
    const out = capture();
    const log = createLogger("warn", out.stream);
    log.error("e1");
    log.warn("w1");
    log.info("i1");
    log.debug("d1");
    expect(out.chunks).toEqual([
      "design-system-mcp [error] e1\n",
      "design-system-mcp [warn] w1\n",
    ]);
  });

  it("FR-003-1 debug level writes every level in order", () => {
    const out = capture();
    const log = createLogger("debug", out.stream);
    log.error("a");
    log.warn("b");
    log.info("c");
    log.debug("d");
    expect(out.chunks).toEqual([
      "design-system-mcp [error] a\n",
      "design-system-mcp [warn] b\n",
      "design-system-mcp [info] c\n",
      "design-system-mcp [debug] d\n",
    ]);
  });

  it("FR-003-1 error level writes only errors", () => {
    const out = capture();
    const log = createLogger("error", out.stream);
    log.warn("w");
    log.error("e");
    expect(out.chunks).toEqual(["design-system-mcp [error] e\n"]);
  });

  it("FR-003-1 info level drops debug but keeps info", () => {
    const out = capture();
    const log = createLogger("info", out.stream);
    log.info("i");
    log.debug("d");
    expect(out.chunks).toEqual(["design-system-mcp [info] i\n"]);
  });
});

describe("logger default stream", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("FR-003-1 without a stream, lines go to console.error and never to stdout", () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const stdoutSpy = vi.spyOn(process.stdout, "write").mockImplementation(() => true);
    const log = createLogger("info");
    log.error("e1");
    log.warn("w1");
    log.info("i1");
    log.debug("d1");
    expect(errorSpy.mock.calls).toEqual([
      ["design-system-mcp [error] e1"],
      ["design-system-mcp [warn] w1"],
      ["design-system-mcp [info] i1"],
    ]);
    expect(stdoutSpy).not.toHaveBeenCalled();
  });
});
