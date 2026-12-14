import type { ImportDeclaration } from "@babel/types";
import { didYouMean } from "../../search/did-you-mean.js";
import type { Rule } from "../index.js";

const MUI = "@mui/material";
const MUI_COMPONENT_PATH = /^@mui\/material\/([A-Z][A-Za-z0-9]*)$/;

// specs/06 §5: a MUI import specifier whose export name is not in `exports`.
export const unknownComponent: Rule = {
  name: "unknown-component",
  visitors: ({ data, report }) => {
    const check = (name: string, line: number, column: number): void => {
      if (data.indexes.exportNames.has(name)) return;
      const best = didYouMean(name, [...data.indexes.propsByComponent.keys()], 1)[0] ??
        didYouMean(name, [...data.indexes.exportNames], 1)[0];
      report({
        rule: "unknown-component",
        severity: "error",
        line,
        column,
        message: `'${name}' is not exported by @mui/material.`,
        ...(best === undefined ? {} : { fix: `Did you mean '${best}'?` }),
      });
    };

    return {
      ImportDeclaration: [
        (node) => {
          const decl = node as ImportDeclaration;
          if (decl.importKind === "type") return;
          const source = decl.source.value;
          const path = MUI_COMPONENT_PATH.exec(source);
          for (const specifier of decl.specifiers) {
            if (specifier.type === "ImportSpecifier") {
              if (source !== MUI || specifier.importKind === "type") continue;
              const imported = specifier.imported;
              const name = imported.type === "Identifier" ? imported.name : imported.value;
              const loc = imported.loc?.start;
              if (loc) check(name, loc.line, loc.column + 1);
            } else if (specifier.type === "ImportDefaultSpecifier" && path) {
              const loc = decl.source.loc?.start;
              if (loc) check(path[1] ?? "", loc.line, loc.column + 1);
            }
          }
        },
      ],
    };
  },
};
