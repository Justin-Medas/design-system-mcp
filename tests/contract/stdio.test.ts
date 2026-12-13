import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { SERVER_VERSION } from "../../src/version.js";

// Spawns the built entry point (npm test builds first) and talks to it over raw stdio.
const ENTRY = resolve("dist/index.js");
const FIXTURES = resolve("tests/fixtures/data");

// Sample arguments per tool name for the session test. Empty until tools exist (FR-056 fills it).
const SAMPLE_ARGS: Record<string, unknown> = {};

interface Session {
  child: ChildProcessWithoutNullStreams;
  stdoutLines: string[];
  stderr: string;
  exited: Promise<number | null>;
}

function start(env: Record<string, string>): Session {
  const child = spawn(process.execPath, [ENTRY], {
    env: { ...process.env, DS_MCP_LOG_LEVEL: "warn", ...env },
    stdio: ["pipe", "pipe", "pipe"],
  });
  const session: Session = {
    child,
    stdoutLines: [],
    stderr: "",
    exited: new Promise((done) => child.on("exit", (code) => done(code))),
  };
  let pending = "";
  child.stdout.on("data", (chunk: Buffer) => {
    pending += chunk.toString("utf8");
    const parts = pending.split("\n");
    pending = parts.pop() ?? "";
    session.stdoutLines.push(...parts.filter((line) => line.length > 0));
  });
  child.stderr.on("data", (chunk: Buffer) => {
    session.stderr += chunk.toString("utf8");
  });
  return session;
}

async function waitFor<T>(read: () => T | undefined, timeoutMs = 10_000): Promise<T> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const value = read();
    if (value !== undefined) return value;
    if (Date.now() > deadline) throw new Error("timed out waiting for stdout");
    await new Promise((done) => setTimeout(done, 10));
  }
}

function findResponse(session: Session, id: number): Record<string, unknown> | undefined {
  for (const line of session.stdoutLines) {
    const message = JSON.parse(line) as Record<string, unknown>;
    if (message.id === id) return message;
  }
  return undefined;
}

async function request(session: Session, id: number, method: string, params?: unknown) {
  session.child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id, method, params: params ?? {} })}\n`);
  const message = await waitFor(() => findResponse(session, id));
  return message;
}

const tempDirs: string[] = [];
afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe("stdio entry point", () => {
  it("AC-SRV-2 ping and initialize result", async () => {
    const session = start({ DS_MCP_DATA_DIR: FIXTURES });
    try {
      const init = await request(session, 1, "initialize", {
        protocolVersion: "2025-06-18",
        capabilities: {},
        clientInfo: { name: "stdio-test", version: "0.0.0" },
      });
      expect(init.result).toMatchObject({
        serverInfo: { name: "design-system-mcp", version: SERVER_VERSION },
        instructions:
          "Design system tools for Material UI (MUI 9.6.0) React screens. " +
          "Use recommend_pattern first for a whole screen, get_component before using a component's props, " +
          "get_tokens for colors, spacing and typography, and validate_code on code before you finish.",
      });
      session.child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" })}\n`);
      const ping = await request(session, 2, "ping");
      expect(ping).toEqual({ jsonrpc: "2.0", id: 2, result: {} });
    } finally {
      session.child.stdin.end();
      await session.exited;
    }
  });

  it("AC-SRV-3 a missing data dir exits 1 within 5 s naming the file", async () => {
    const missing = join(tmpdir(), "ds-mcp-does-not-exist-" + process.pid);
    const session = start({ DS_MCP_DATA_DIR: missing });
    const code = await Promise.race([
      session.exited,
      new Promise<"timeout">((done) => setTimeout(() => done("timeout"), 5_000)),
    ]);
    expect(code).toBe(1);
    expect(session.stdoutLines).toEqual([]);
    expect(session.stderr).toBe(
      "design-system-mcp: data error in components.json: : file is missing\ndesign-system-mcp: data error in tokens.json: : file is missing\n",
    );
  });

  it("AC-SRV-3 an invalid components.json exits 1 within 5 s naming the file and problem", async () => {
    const dir = mkdtempSync(join(tmpdir(), "ds-mcp-invalid-"));
    tempDirs.push(dir);
    cpSync(FIXTURES, dir, { recursive: true });
    writeFileSync(join(dir, "components.json"), "{}");
    const session = start({ DS_MCP_DATA_DIR: dir });
    const code = await Promise.race([
      session.exited,
      new Promise<"timeout">((done) => setTimeout(() => done("timeout"), 5_000)),
    ]);
    expect(code).toBe(1);
    expect(session.stdoutLines).toEqual([]);
    expect(session.stderr).toBe(
      "design-system-mcp: data error in components.json: meta: Invalid input: expected object, received undefined\n",
    );
  });

  it("AC-SRV-4 every stdout line is a JSON-RPC message during a session calling every registered tool", async () => {
    const session = start({ DS_MCP_DATA_DIR: FIXTURES });
    try {
      await request(session, 1, "initialize", {
        protocolVersion: "2025-06-18",
        capabilities: {},
        clientInfo: { name: "stdio-test", version: "0.0.0" },
      });
      await request(session, 2, "ping");
      const listed = await request(session, 3, "tools/list");
      const tools = (listed.result as { tools: { name: string }[] }).tools;
      let id = 4;
      for (const tool of tools) {
        await request(session, id++, "tools/call", {
          name: tool.name,
          arguments: SAMPLE_ARGS[tool.name] ?? {},
        });
      }
      const messages = session.stdoutLines.map((line) => JSON.parse(line) as Record<string, unknown>);
      for (const message of messages) {
        expect(message.jsonrpc).toBe("2.0");
      }
      expect(messages.map((m) => m.id)).toEqual([1, 2, 3, ...Array.from({ length: tools.length }, (_, i) => 4 + i)]);
    } finally {
      session.child.stdin.end();
      await session.exited;
    }
  });

  it("FR-017-1 ready line at info", async () => {
    const session = start({ DS_MCP_DATA_DIR: FIXTURES, DS_MCP_LOG_LEVEL: "info" });
    try {
      await waitFor(() => (session.stderr.includes("ready (") ? true : undefined));
      expect(session.stderr).toContain(
        "design-system-mcp [info] ready (13 components, 3 patterns, MUI 9.6.0)",
      );
    } finally {
      session.child.stdin.end();
      await session.exited;
    }
  });

  it("FR-017-2 stdin close exits 0", async () => {
    const session = start({ DS_MCP_DATA_DIR: FIXTURES });
    session.child.stdin.end();
    const code = await Promise.race([
      session.exited,
      new Promise<"timeout">((done) => setTimeout(() => done("timeout"), 5_000)),
    ]);
    expect(code).toBe(0);
  });
});
