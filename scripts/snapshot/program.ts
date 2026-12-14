import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

export interface CuratedEntry {
  category: string;
  summary: string;
  keywords: string[];
  a11yNotes: string[];
  examples: unknown[];
}

export interface ComponentFields {
  name: string;
  import: string;
  docsUrl: string | null;
  inheritsFrom: string | null;
  category: string;
  summary: string;
  keywords: string[];
  a11yNotes: string[];
  examples: unknown[];
}

export interface SnapshotProgram {
  program: ts.Program;
  checker: ts.TypeChecker;
  muiVersion: string;
  exports: string[];
  components: ComponentFields[];
  /** The `__Props_<Name>` type of each curated component, for FR-022. */
  propsTypes: Map<string, ts.Type>;
  /** Sorted, one line per problem (specs/08 §2). */
  problems: string[];
}

const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

export function buildEntrySource(names: string[]): string {
  const lines = ["import * as Mui from '@mui/material';", "export type __Mui = typeof Mui;"];
  for (const n of names) {
    lines.push(`import ${n} from '@mui/material/${n}';`);
    lines.push(`import type { ${n}Props } from '@mui/material/${n}';`);
    lines.push(`export type __Props_${n} = ${n}Props;`);
    lines.push(`export const __Component_${n} = ${n};`);
  }
  return lines.join("\n") + "\n";
}

export function buildProgram(
  curation: Record<string, CuratedEntry>,
  root: string = process.cwd(),
): SnapshotProgram {
  const names = Object.keys(curation).sort(compare);
  const entryPath = path.join(root, ".cache", "snapshot-entry.ts");
  mkdirSync(path.dirname(entryPath), { recursive: true });
  writeFileSync(entryPath, buildEntrySource(names));

  const program = ts.createProgram([entryPath], {
    strict: true,
    jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    skipLibCheck: true,
    noEmit: true,
  });
  const checker = program.getTypeChecker();
  const entry = program.getSourceFile(entryPath);
  if (!entry) throw new Error("snapshot entry file was not loaded");

  const muiVersion = (
    JSON.parse(readFileSync(path.join(root, "node_modules/@mui/material/package.json"), "utf8")) as {
      version: string;
    }
  ).version;

  const moduleSymbol = (spec: string): ts.Symbol | undefined => {
    for (const st of entry.statements) {
      if (ts.isImportDeclaration(st) && ts.isStringLiteral(st.moduleSpecifier) && st.moduleSpecifier.text === spec) {
        return checker.getSymbolAtLocation(st.moduleSpecifier);
      }
    }
    return undefined;
  };

  const muiSymbol = moduleSymbol("@mui/material");
  const exportNames = muiSymbol ? checker.getExportsOfModule(muiSymbol).map((s) => s.getName()) : [];
  const exports = [...new Set(exportNames.filter((n) => n !== "default"))].sort(compare);
  const exported = new Set(exports);

  const problems: string[] = [];
  const components: ComponentFields[] = [];
  const propsTypes = new Map<string, ts.Type>();
  const aliasTypes = new Map<string, ts.Type>();
  for (const st of entry.statements) {
    if (ts.isTypeAliasDeclaration(st) && st.name.text.startsWith("__Props_")) {
      aliasTypes.set(st.name.text.slice("__Props_".length), checker.getTypeAtLocation(st.name));
    }
  }

  for (const name of names) {
    const entryData = curation[name] as CuratedEntry;
    if (!exported.has(name)) {
      problems.push(`curation/components.json: '${name}' is not exported by @mui/material ${muiVersion}.`);
      continue;
    }
    const mod = moduleSymbol(`@mui/material/${name}`);
    const modExports = mod ? checker.getExportsOfModule(mod) : [];
    if (!modExports.some((s) => s.getName() === `${name}Props`)) {
      problems.push(`curation/components.json: '@mui/material/${name}' does not export '${name}Props'.`);
      continue;
    }
    const def = modExports.find((s) => s.getName() === "default");
    let doc = "";
    if (def) {
      const target = def.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(def) : def;
      doc = ts.displayPartsToString(target.getDocumentationComment(checker));
    }
    const demos = /Demos:([\s\S]*?)(?:\n\s*\n\s*API:|$)/.exec(doc);
    const url = demos ? /https?:\/\/[^\s)\]>]+/.exec(demos[1] as string) : null;
    const inherits = /inherits \[([A-Za-z0-9]+) API\]/.exec(doc);
    components.push({
      name,
      import: `import ${name} from '@mui/material/${name}';`,
      docsUrl: url ? url[0] : null,
      inheritsFrom: inherits ? (inherits[1] as string) : null,
      category: entryData.category,
      summary: entryData.summary,
      keywords: entryData.keywords,
      a11yNotes: entryData.a11yNotes,
      examples: entryData.examples,
    });
    const t = aliasTypes.get(name);
    if (t) propsTypes.set(name, t);
  }

  return { program, checker, muiVersion, exports, components, propsTypes, problems: problems.sort(compare) };
}
