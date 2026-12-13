import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { z } from "zod";
import { SCHEMA_FILES } from "../src/data/schemas.js";

export function render(schema: z.ZodType): string {
  return `${JSON.stringify(z.toJSONSchema(schema), null, 2)}\n`;
}

/** Returns the names of stale or missing files; writes them instead when check is false. */
export function run(dir: string, check: boolean): string[] {
  const stale: string[] = [];
  if (!check) mkdirSync(dir, { recursive: true });
  for (const [file, schema] of Object.entries(SCHEMA_FILES)) {
    const path = join(dir, file);
    const fresh = render(schema);
    if (check) {
      if (!existsSync(path) || readFileSync(path, "utf8") !== fresh) stale.push(file);
    } else {
      writeFileSync(path, fresh);
    }
  }
  return stale;
}

const isEntry =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isEntry) {
  const args = process.argv.slice(2);
  const dirIdx = args.indexOf("--dir");
  const dir = resolve(dirIdx >= 0 ? (args[dirIdx + 1] ?? "schemas") : "schemas");
  const stale = run(dir, args.includes("--check"));
  if (stale.length > 0) {
    process.stderr.write(`Stale or missing schema files: ${stale.join(", ")}\n`);
    process.exit(1);
  }
}
