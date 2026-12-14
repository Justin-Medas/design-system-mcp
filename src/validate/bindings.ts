import type { File, ImportDeclaration, JSXOpeningElement, Node } from "@babel/types";
import type { Indexes } from "../data/indexes.js";
import { walk } from "./walk.js";

// specs/06 §4: which local names refer to MUI components, built from the whole file.
export interface Bindings {
  // Local name to MUI export name.
  readonly named: ReadonlyMap<string, string>;
  // Local names of `import * as M from '@mui/material'`.
  readonly namespaces: ReadonlySet<string>;
  // Names from other imports and from declarations anywhere in the file.
  readonly nonMui: ReadonlySet<string>;
}

// specs/06 §4 element name resolution. `curated` means the name has props data.
export type ElementName =
  | { readonly kind: "mui"; readonly name: string; readonly curated: boolean; readonly exported: boolean }
  | { readonly kind: "intrinsic"; readonly name: string };

const MUI = "@mui/material";
const MUI_COMPONENT_PATH = /^@mui\/material\/([A-Z][A-Za-z0-9]*)$/;
const MUI_LOWERCASE_PATH = /^@mui\/material\/[a-z]/;

export function buildBindings(ast: File): Bindings {
  const named = new Map<string, string>();
  const namespaces = new Set<string>();
  const nonMui = new Set<string>();

  walk(ast, {
    ImportDeclaration: [
      (node) => {
        if (node.type === "ImportDeclaration") addImport(node, named, namespaces, nonMui);
      },
    ],
    VariableDeclarator: [(node) => addAll(declaredNames(node), nonMui)],
    FunctionDeclaration: [(node) => addAll(declaredNames(node), nonMui)],
    ClassDeclaration: [(node) => addAll(declaredNames(node), nonMui)],
    TSTypeAliasDeclaration: [(node) => addAll(declaredNames(node), nonMui)],
    TSInterfaceDeclaration: [(node) => addAll(declaredNames(node), nonMui)],
    TSEnumDeclaration: [(node) => addAll(declaredNames(node), nonMui)],
  });

  return { named, namespaces, nonMui };
}

function addImport(
  node: ImportDeclaration,
  named: Map<string, string>,
  namespaces: Set<string>,
  nonMui: Set<string>,
): void {
  if (node.importKind === "type") return;
  const source = node.source.value;
  if (source !== MUI && MUI_LOWERCASE_PATH.test(source)) return;
  const componentPath = MUI_COMPONENT_PATH.exec(source);

  for (const specifier of node.specifiers) {
    if (specifier.type === "ImportSpecifier" && specifier.importKind === "type") continue;
    const local = specifier.local.name;
    if (source === MUI && specifier.type === "ImportSpecifier") {
      named.set(local, specifier.imported.type === "Identifier" ? specifier.imported.name : specifier.imported.value);
    } else if (source === MUI && specifier.type === "ImportNamespaceSpecifier") {
      namespaces.add(local);
    } else if (componentPath && specifier.type === "ImportDefaultSpecifier") {
      named.set(local, componentPath[1] ?? local);
    } else {
      nonMui.add(local);
    }
  }
}

function addAll(names: readonly string[], target: Set<string>): void {
  for (const name of names) target.add(name);
}

// Names a declaration introduces. Destructuring patterns are unpacked.
function declaredNames(node: Node): string[] {
  switch (node.type) {
    case "VariableDeclarator":
      return patternNames(node.id);
    case "FunctionDeclaration":
    case "ClassDeclaration":
    case "TSTypeAliasDeclaration":
    case "TSInterfaceDeclaration":
    case "TSEnumDeclaration":
      return node.id ? [node.id.name] : [];
    default:
      return [];
  }
}

function patternNames(node: Node): string[] {
  switch (node.type) {
    case "Identifier":
      return [node.name];
    case "ObjectPattern":
      return node.properties.flatMap((property) =>
        property.type === "RestElement" ? patternNames(property.argument) : patternNames(property.value),
      );
    case "ArrayPattern":
      return node.elements.flatMap((element) => (element ? patternNames(element) : []));
    case "AssignmentPattern":
      return patternNames(node.left);
    case "RestElement":
      return patternNames(node.argument);
    default:
      return [];
  }
}

// specs/06 §4 rules 1 to 6.
export function resolveElement(
  name: JSXOpeningElement["name"],
  bindings: Bindings,
  indexes: Pick<Indexes, "propsByComponent" | "exportNames">,
): ElementName | undefined {
  const mui = (exportName: string): ElementName => ({
    kind: "mui",
    name: exportName,
    curated: indexes.propsByComponent.has(exportName),
    exported: indexes.exportNames.has(exportName),
  });

  if (name.type === "JSXMemberExpression") {
    if (name.object.type === "JSXIdentifier" && bindings.namespaces.has(name.object.name)) {
      return mui(name.property.name);
    }
    return undefined;
  }
  if (name.type !== "JSXIdentifier") return undefined;

  const local = name.name;
  const exportName = bindings.named.get(local);
  if (exportName !== undefined) return mui(exportName);
  if (bindings.nonMui.has(local) || bindings.namespaces.has(local)) return undefined;
  if (/^[A-Z]/.test(local)) return indexes.propsByComponent.has(local) ? mui(local) : undefined;
  if (/^[a-z]/.test(local)) return { kind: "intrinsic", name: local };
  return undefined;
}
