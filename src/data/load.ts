import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { z } from "zod";
import { ComponentsFile, Pattern, TOKEN_GROUPS, TokensFile } from "./schemas.js";
import { buildIndexes, type Indexes } from "./indexes.js";

export type ComponentsData = z.output<typeof ComponentsFile>;
export type TokensData = z.output<typeof TokensFile>;
export type PatternData = z.output<typeof Pattern>;

/** One problem in a data file. `path` is the JSON path of the item, or "" for whole-file problems. */
export interface DataProblem {
  file: string;
  path: string;
  message: string;
}

/** Thrown by loadData with every problem found. src/index.ts prints one line per problem. */
export class DataLoadError extends Error {
  readonly problems: readonly DataProblem[];

  constructor(problems: readonly DataProblem[]) {
    super(`data failed to load: ${problems.length} problem(s)`);
    this.name = "DataLoadError";
    this.problems = problems;
  }
}

export interface DataSet {
  readonly components: ComponentsData;
  readonly tokens: TokensData;
  readonly patterns: readonly PatternData[];
  readonly indexes: Indexes;
}

/** A parsed pattern file. `stem` is the file name without `.json`. */
export interface PatternFile {
  file: string;
  stem: string;
  pattern: PatternData;
}

const COMPONENTS = "components.json";
const TOKENS = "tokens.json";

/** specs/05 §6 step 3: integrity checks I-1 to I-8 over already-parsed files. Pure. */
export function checkIntegrity(
  components: ComponentsData,
  tokens: TokensData,
  patterns: readonly PatternFile[],
): DataProblem[] {
  const problems: DataProblem[] = [];
  const exports = new Set(components.exports);
  const componentNames = new Set(components.components.map((c) => c.name));

  components.components.forEach((component, i) => {
    if (!exports.has(component.name)) {
      problems.push({
        file: COMPONENTS,
        path: `components.${i}.name`,
        message: `I-1 component "${component.name}" is not in exports`,
      });
    }
    if (component.inheritsFrom !== null && !exports.has(component.inheritsFrom)) {
      problems.push({
        file: COMPONENTS,
        path: `components.${i}.inheritsFrom`,
        message: `I-1 component "${component.name}" inherits from "${component.inheritsFrom}" which is not in exports`,
      });
    }
    component.domAttributeSets.forEach((setName, j) => {
      if (!Object.hasOwn(components.domAttributeSets, setName)) {
        problems.push({
          file: COMPONENTS,
          path: `components.${i}.domAttributeSets.${j}`,
          message: `I-2 component "${component.name}" uses DOM attribute set "${setName}" that is not defined`,
        });
      }
    });
  });

  const ids = new Set<string>();
  const triggerOwner = new Map<string, string>();
  for (const { file, stem, pattern } of patterns) {
    pattern.components.forEach((name, k) => {
      if (!componentNames.has(name)) {
        problems.push({
          file,
          path: `components.${k}`,
          message: `I-3 pattern "${pattern.id}" uses component "${name}" that is not in components.json`,
        });
      }
    });
    if (pattern.id !== stem) {
      problems.push({
        file,
        path: "id",
        message: `I-4 pattern id "${pattern.id}" does not match file name "${stem}"`,
      });
    } else if (ids.has(pattern.id)) {
      problems.push({ file, path: "id", message: `I-4 pattern id "${pattern.id}" is not unique` });
    }
    ids.add(pattern.id);
    for (const trigger of pattern.triggers) {
      const owner = triggerOwner.get(trigger);
      if (owner === undefined) {
        triggerOwner.set(trigger, pattern.id);
      } else {
        problems.push({
          file,
          path: "triggers",
          message: `I-5 trigger "${trigger}" is also in pattern "${owner}"`,
        });
      }
    }
  }

  // MUI's default theme has palette paths in one mode only (e.g. palette.text.icon), so palette is exempt from I-6.
  for (const group of TOKEN_GROUPS.filter((g) => g !== "palette")) {
    const light = new Set(tokens.modes.light[group].map((t) => t.path));
    const dark = new Set(tokens.modes.dark[group].map((t) => t.path));
    for (const path of light) {
      if (!dark.has(path)) {
        problems.push({
          file: TOKENS,
          path: `modes.dark.${group}`,
          message: `I-6 "${path}" is in light but not in dark`,
        });
      }
    }
    for (const path of dark) {
      if (!light.has(path)) {
        problems.push({
          file: TOKENS,
          path: `modes.light.${group}`,
          message: `I-6 "${path}" is in dark but not in light`,
        });
      }
    }
  }

  if (tokens.meta.muiVersion !== components.meta.muiVersion) {
    problems.push({
      file: TOKENS,
      path: "meta.muiVersion",
      message: `I-7 muiVersion "${tokens.meta.muiVersion}" differs from components.json "${components.meta.muiVersion}"`,
    });
  }

  if (components.meta.componentCount !== components.components.length) {
    problems.push({
      file: COMPONENTS,
      path: "meta.componentCount",
      message: `I-8 componentCount is ${components.meta.componentCount} but components.json has ${components.components.length} components`,
    });
  }

  return problems;
}

/** Reads and parses one JSON file. Returns undefined and records a problem when it cannot. */
function readJson(path: string, file: string, problems: DataProblem[]): { value: unknown } | undefined {
  if (!existsSync(path)) {
    problems.push({ file, path: "", message: "file is missing" });
    return undefined;
  }
  try {
    return { value: JSON.parse(readFileSync(path, "utf8")) as unknown };
  } catch (err) {
    problems.push({ file, path: "", message: `invalid JSON: ${(err as Error).message}` });
    return undefined;
  }
}

/** Parses a file with its schema. A schema violation records the first issue only. */
function parseFile<T>(
  dir: string,
  file: string,
  schema: z.ZodType<T>,
  problems: DataProblem[],
): T | undefined {
  const raw = readJson(join(dir, file), file, problems);
  if (raw === undefined) return undefined;
  const result = schema.safeParse(raw.value);
  if (result.success) return result.data;
  const issue = result.error.issues[0];
  problems.push({
    file,
    path: (issue?.path ?? []).map(String).join("."),
    message: issue?.message ?? "invalid",
  });
  return undefined;
}

function readPatterns(dir: string, problems: DataProblem[]): PatternFile[] {
  const folder = join(dir, "patterns");
  if (!existsSync(folder)) return [];
  const names = readdirSync(folder)
    .filter((name) => name.endsWith(".json"))
    .sort();
  const patterns: PatternFile[] = [];
  for (const name of names) {
    const file = `patterns/${name}`;
    const pattern = parseFile(dir, file, Pattern, problems);
    if (pattern !== undefined) {
      patterns.push({ file, stem: name.slice(0, -".json".length), pattern });
    }
  }
  return patterns;
}

function deepFreeze<T>(value: T): T {
  if (typeof value === "object" && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) {
      deepFreeze(child);
    }
  }
  return value;
}

/**
 * specs/05 §6: parses components.json and tokens.json (required) and patterns/*.json
 * (optional folder, file-name order), runs integrity checks I-1 to I-8, builds the
 * indexes and returns a frozen DataSet. Throws DataLoadError with every problem.
 */
export function loadData(dir: string): DataSet {
  const problems: DataProblem[] = [];
  const components = parseFile(dir, COMPONENTS, ComponentsFile, problems);
  const tokens = parseFile(dir, TOKENS, TokensFile, problems);
  const patterns = readPatterns(dir, problems);
  if (problems.length > 0 || components === undefined || tokens === undefined) {
    throw new DataLoadError(problems);
  }

  const integrity = checkIntegrity(components, tokens, patterns);
  if (integrity.length > 0) {
    throw new DataLoadError(integrity);
  }

  return deepFreeze({
    components,
    tokens,
    patterns: patterns.map((p) => p.pattern),
    indexes: buildIndexes({ components, tokens }, patterns.map((p) => p.pattern)),
  });
}
