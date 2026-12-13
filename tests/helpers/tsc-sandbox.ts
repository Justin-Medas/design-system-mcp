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
    try {
      await run(process.execPath, [tsc, "--noEmit", "-p", dir, "--pretty", "false"], { cwd: root });
    } catch (e) {
      stdout = (e as { stdout?: string }).stdout ?? "";
    }
    const entries = stdout.split(/\r?\n(?=\S)/);
    for (const entry of entries) {
      const m = DIAG.exec(entry);
      if (!m) continue;
      const file = path.relative(dir, path.resolve(root, m[1] as string)).split(path.sep).join("/");
      const list = result[file];
      if (list) {
        list.push({ file, line: Number(m[2]), column: Number(m[3]), message: (m[4] as string).trim() });
      }
    }
    return result;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
