import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const SANDBOX_ROOT = path.join(root, ".cache", "tsc-sandbox");
export const SANDBOX_TSCONFIG = path.join(root, "evals", "llm", "sandbox", "tsconfig.json");

export interface Diagnostic {
  file: string;
  line: number;
  column: number;
  message: string;
}

export async function sandboxCompilerOptions(): Promise<Record<string, unknown>> {
  const parsed = JSON.parse(await readFile(SANDBOX_TSCONFIG, "utf8")) as {
    compilerOptions: Record<string, unknown>;
  };
  return parsed.compilerOptions;
}

const DIAG = /^(.+?)\((\d+),(\d+)\): error TS\d+: ([\s\S]*)$/;

/** Fills result from tsc output; throws if tsc failed in a way that was not attributed to an input file. */
export function collectDiagnostics(
  code: number,
  stdout: string,
  stderr: string,
  dir: string,
  result: Record<string, Diagnostic[]>,
): void {
  let attributed = 0;
  let unattributed = 0;
  for (const entry of stdout.split(/\r?\n(?=\S)/)) {
    if (!/error TS\d+:/.test(entry)) continue;
    const m = DIAG.exec(entry);
    if (!m) {
      unattributed++;
      continue;
    }
    const file = path.relative(dir, path.resolve(root, m[1] as string)).split(path.sep).join("/");
    const list = result[file];
    if (list) {
      attributed++;
      list.push({ file, line: Number(m[2]), column: Number(m[3]), message: (m[4] as string).trim() });
    } else {
      unattributed++;
    }
  }
  if (unattributed > 0 || (code !== 0 && attributed === 0)) {
    throw new Error(`tsc reported errors not attributed to an input file (exit ${code}):\n${stdout}\n${stderr}`);
  }
}

/** Typechecks the given files (name -> source); returns diagnostics grouped by file name. */
export async function typecheckFiles(
  files: Record<string, string>,
  onRunDir?: (dir: string) => void,
): Promise<Record<string, Diagnostic[]>> {
  const dir = path.join(SANDBOX_ROOT, randomUUID());
  onRunDir?.(dir);
  const names = Object.keys(files);
  const result: Record<string, Diagnostic[]> = {};
  for (const n of names) result[n] = [];
  try {
    await mkdir(dir, { recursive: true });
    for (const n of names) {
      const target = path.join(dir, n);
      await mkdir(path.dirname(target), { recursive: true });
      await writeFile(target, files[n] ?? "");
    }
    const tsconfig = { compilerOptions: await sandboxCompilerOptions(), include: names };
    await writeFile(path.join(dir, "tsconfig.json"), JSON.stringify(tsconfig));
    const tsc = path.join(root, "node_modules", "typescript", "bin", "tsc");
    let stdout = "";
    let stderr = "";
    let code: unknown = 0;
    try {
      await run(process.execPath, [tsc, "--noEmit", "-p", dir, "--pretty", "false"], {
        cwd: root,
        maxBuffer: 64 * 1024 * 1024,
      });
    } catch (e) {
      const err = e as { stdout?: string; stderr?: string; code?: unknown; killed?: boolean; signal?: unknown };
      stdout = err.stdout ?? "";
      stderr = err.stderr ?? "";
      code = err.code;
      if (err.killed || err.signal || typeof code !== "number") {
        throw new Error(`tsc did not run properly (code ${String(code)}):\n${stdout}\n${stderr}`);
      }
    }
    collectDiagnostics(code === 0 ? 0 : (code as number), stdout, stderr, dir, result);
    return result;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
