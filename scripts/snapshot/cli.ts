import { mkdirSync, readFileSync, existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { z } from "zod";
import { checkIntegrity } from "../../src/data/load.js";
import {
  ComponentsFile,
  CurationFile,
  TokensFile,
  TokenUsageFile,
} from "../../src/data/schemas.js";

export type CurationData = z.output<typeof CurationFile>;
export type TokenUsageData = z.output<typeof TokenUsageFile>;

export interface BuilderResult {
  /** The file body without `$schema`; the CLI adds it as the first key. */
  value: Record<string, unknown>;
  problems: string[];
}

export interface Builders {
  buildComponents(curation: CurationData): BuilderResult;
  buildTokens(
    tokenUsage: TokenUsageData,
    curation: CurationData,
  ): BuilderResult;
}

export interface GeneratorIo {
  err(line: string): void;
}

export const EXIT_OK = 0;
export const EXIT_PROBLEM = 1;
export const EXIT_DIFFERENT = 2;

const COMPONENTS_FILE = "components.json";
const TOKENS_FILE = "tokens.json";
const COMPONENTS_SCHEMA = "../schemas/components.schema.json";
const TOKENS_SCHEMA = "../schemas/tokens.schema.json";

interface Options {
  out: string;
  curation: string;
  check: boolean;
}

function parseArgs(argv: readonly string[]): Options | string {
  const opts: Options = { out: "data", curation: "curation", check: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i] as string;
    if (arg === "--check") {
      opts.check = true;
    } else if (arg === "--out" || arg === "--curation") {
      const next = argv[i + 1];
      if (next === undefined || next.startsWith("--"))
        return `missing value for ${arg}`;
      if (arg === "--out") opts.out = next;
      else opts.curation = next;
      i++;
    } else {
      return `unknown argument ${arg}`;
    }
  }
  return opts;
}

function readJson(path: string, file: string, problems: string[]): unknown {
  if (!existsSync(path)) {
    problems.push(`${file}: file not found at ${path}`);
    return undefined;
  }
  try {
    return JSON.parse(readFileSync(path, "utf8")) as unknown;
  } catch (error) {
    problems.push(`${file}: invalid JSON: ${(error as Error).message}`);
    return undefined;
  }
}

function zodProblems(
  file: string,
  issues: { path: PropertyKey[]; message: string }[],
): string[] {
  return issues.map(
    (i) => `${file}: ${i.path.map(String).join(".") || "(root)"}: ${i.message}`,
  );
}

function serialize(schema: string, value: Record<string, unknown>): string {
  const rest = { ...value };
  delete rest.$schema;
  return JSON.stringify({ $schema: schema, ...rest }, null, 2) + "\n";
}

/** Runs the generator CLI and returns the process exit code. Pure apart from the given folders. */
export function runGenerator(
  argv: readonly string[],
  builders: Builders,
  io: GeneratorIo,
): number {
  const parsed = parseArgs(argv);
  if (typeof parsed === "string") {
    io.err(`generate-snapshot: ${parsed}`);
    return EXIT_PROBLEM;
  }

  const problems: string[] = [];
  const curationDir = parsed.curation;
  const curationRaw = readJson(
    join(curationDir, "components.json"),
    "components.json",
    problems,
  );
  const usageRaw = readJson(
    join(curationDir, "token-usage.json"),
    "token-usage.json",
    problems,
  );

  let curation: CurationData | undefined;
  let usage: TokenUsageData | undefined;
  if (curationRaw !== undefined) {
    const result = CurationFile.safeParse(curationRaw);
    if (result.success) curation = result.data;
    else problems.push(...zodProblems("components.json", result.error.issues));
  }
  if (usageRaw !== undefined) {
    const result = TokenUsageFile.safeParse(usageRaw);
    if (result.success) usage = result.data;
    else problems.push(...zodProblems("token-usage.json", result.error.issues));
  }

  let components: Record<string, unknown> | undefined;
  let tokens: Record<string, unknown> | undefined;
  if (curation && usage) {
    const c = builders.buildComponents(curation);
    const t = builders.buildTokens(usage, curation);
    problems.push(...c.problems, ...t.problems);
    components = { $schema: COMPONENTS_SCHEMA, ...c.value };
    tokens = { $schema: TOKENS_SCHEMA, ...t.value };
  }
  if (problems.length === 0 && components && tokens) {
    const cResult = ComponentsFile.safeParse(components);
    if (!cResult.success)
      problems.push(...zodProblems(COMPONENTS_FILE, cResult.error.issues));
    const tResult = TokensFile.safeParse(tokens);
    if (!tResult.success)
      problems.push(...zodProblems(TOKENS_FILE, tResult.error.issues));
    if (cResult.success && tResult.success) {
      const integrity = checkIntegrity(cResult.data, tResult.data, []);
      problems.push(
        ...integrity.map((p) => `${p.file}: ${p.path}: ${p.message}`),
      );
    }
  }

  if (problems.length > 0 || !components || !tokens) {
    for (const problem of problems) io.err(problem);
    return EXIT_PROBLEM;
  }

  const outputs: [string, string][] = [
    [COMPONENTS_FILE, serialize(COMPONENTS_SCHEMA, components)],
    [TOKENS_FILE, serialize(TOKENS_SCHEMA, tokens)],
  ];

  if (parsed.check) {
    let code = EXIT_OK;
    for (const [file, text] of outputs) {
      const path = join(parsed.out, file);
      if (!existsSync(path)) {
        io.err(`${file}: missing at ${path}`);
        code = EXIT_DIFFERENT;
      } else if (readFileSync(path, "utf8") !== text) {
        io.err(`${file}: differs from generated output`);
        code = EXIT_DIFFERENT;
      }
    }
    return code;
  }

  mkdirSync(parsed.out, { recursive: true });
  for (const [file, text] of outputs) {
    writeFileSync(join(parsed.out, file), text, "utf8");
  }
  return EXIT_OK;
}
