import path from "node:path";
import { pathToFileURL } from "node:url";
import type ts from "typescript";
import {
  EXIT_PROBLEM,
  runGenerator,
  type Builders,
  type CurationData,
} from "./snapshot/cli.js";
import { buildProgram } from "./snapshot/program.js";
import { extractProps, mergeDomAttributeSets } from "./snapshot/props.js";
import { buildTokenModes } from "./snapshot/tokens.js";

const GENERATOR_VERSION = 1;

function createBuilders(root: string): Builders {
  let muiVersion = "";
  return {
    buildComponents(curation: CurationData) {
      const snap = buildProgram(curation.components, root);
      muiVersion = snap.muiVersion;
      if (snap.problems.length > 0)
        return { value: {}, problems: snap.problems };
      const entry = snap.program.getSourceFile(
        path.join(root, ".cache", "snapshot-entry.ts"),
      ) as ts.SourceFile;
      const attributes: Record<string, string[]>[] = [];
      const components = snap.components.map((c) => {
        const extracted = extractProps(
          snap.checker,
          snap.propsTypes.get(c.name) as ts.Type,
          entry,
        );
        attributes.push(extracted.attributes);
        return {
          name: c.name,
          import: c.import,
          category: c.category,
          summary: c.summary,
          keywords: c.keywords,
          docsUrl: c.docsUrl,
          inheritsFrom: c.inheritsFrom,
          props: extracted.props,
          domAttributeSets: extracted.domAttributeSets,
          slots: extracted.slots,
          a11yNotes: c.a11yNotes,
          examples: c.examples,
        };
      });
      return {
        value: {
          meta: {
            muiVersion: snap.muiVersion,
            generatorVersion: GENERATOR_VERSION,
            componentCount: components.length,
          },
          exports: snap.exports,
          domAttributeSets: mergeDomAttributeSets(attributes),
          components,
        },
        problems: [],
      };
    },
    buildTokens(usage) {
      const { modes, problems } = buildTokenModes(usage.rules);
      return {
        value: {
          meta: { muiVersion, generatorVersion: GENERATOR_VERSION },
          modes,
        },
        problems: [...new Set(problems)].sort(),
      };
    },
  };
}

export function main(argv: string[]): number {
  return runGenerator(argv, createBuilders(process.cwd()), {
    err: (line) => process.stderr.write(line + "\n"),
  });
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`generate-snapshot: ${(error as Error).message}\n`);
    process.exitCode = EXIT_PROBLEM;
  }
}
