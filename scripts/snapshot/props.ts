import ts from "typescript";

export interface PropEntry {
  name: string;
  type: string;
  required: boolean;
  default?: string;
  description: string;
  values?: string[];
  deprecated?: true;
  deprecationNote?: string;
}

export interface SlotEntry {
  name: string;
  description: string;
}

export interface ExtractedProps {
  props: PropEntry[];
  /** Sorted set names this component uses. */
  domAttributeSets: string[];
  /** Set name to sorted attribute names found on this component. */
  attributes: Record<string, string[]>;
  slots: SlotEntry[];
}

const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
export const collapse = (s: string) => s.replace(/\s+/g, " ").trim();
export const cut = (s: string, max: number) => (s.length > max ? s.slice(0, max - 1) + "…" : s);

const inDir = (d: ts.Declaration, dir: string) => d.getSourceFile().fileName.includes(dir);

function setName(d: ts.Declaration): string | undefined {
  let n: ts.Node | undefined = d.parent;
  while (n) {
    if (ts.isInterfaceDeclaration(n) || ts.isTypeAliasDeclaration(n)) return n.name.text;
    n = n.parent;
  }
  return undefined;
}

function closedValues(t: ts.Type): { values: string[]; hasFalse: boolean } | undefined {
  const members = t.isUnion() ? t.types : [t];
  const values: string[] = [];
  let hasFalse = false;
  for (const m of members) {
    if (m.flags & ts.TypeFlags.BooleanLiteral && (m as unknown as { intrinsicName: string }).intrinsicName === "false") {
      hasFalse = true;
    } else if (m.isStringLiteral()) {
      values.push(m.value);
    } else {
      return undefined;
    }
  }
  if (values.length === 0) return undefined;
  return { values: [...new Set(values)].sort(compare), hasFalse };
}

/** Collapsed JSDoc, cut at 500 for props (specs/08 §4.5) and 300 for slots (specs/08 §4.7). */
function docs(checker: ts.TypeChecker, symbol: ts.Symbol, max: number): string {
  return cut(collapse(ts.displayPartsToString(symbol.getDocumentationComment(checker))), max);
}

function buildProp(checker: ts.TypeChecker, symbol: ts.Symbol, decl: ts.Declaration, location: ts.Node): PropEntry {
  const t = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(symbol, location));
  const closed = closedValues(t);
  let type: string;
  if (closed) {
    type = closed.values.map((v) => `'${v}'`).join(" | ") + (closed.hasFalse ? " | false" : "");
  } else {
    const annotation = (decl as { type?: ts.TypeNode }).type;
    type = annotation
      ? collapse(annotation.getText())
      : checker.typeToString(t, undefined, ts.TypeFormatFlags.NoTruncation);
  }
  type = cut(type, 300);
  const tags = symbol.getJsDocTags(checker);
  const def = tags.find((x) => x.name === "default");
  // Keys in specs/05 §1.2 order: name, type, required, default, description, values, deprecated, deprecationNote.
  const prop: PropEntry = {
    name: symbol.getName(),
    type,
    required: (symbol.flags & ts.SymbolFlags.Optional) === 0,
    ...(def ? { default: ts.displayPartsToString(def.text).trim() } : {}),
    description: docs(checker, symbol, 500),
  };
  if (closed) prop.values = closed.values;
  const dep = tags.find((x) => x.name === "deprecated");
  if (dep) {
    prop.deprecated = true;
    const note = collapse(ts.displayPartsToString(dep.text));
    if (note) prop.deprecationNote = note;
  }
  return prop;
}

export function extractProps(checker: ts.TypeChecker, propsType: ts.Type, location: ts.Node): ExtractedProps {
  const props: PropEntry[] = [];
  const attrs = new Map<string, Set<string>>();
  let slots: SlotEntry[] = [];

  for (const symbol of checker.getPropertiesOfType(checker.getApparentType(propsType))) {
    const decls = symbol.getDeclarations() ?? [];
    const mui = decls.find((d) => inDir(d, "/node_modules/@mui/"));
    if (mui) {
      props.push(buildProp(checker, symbol, mui, location));
      if (symbol.getName() === "slots") {
        const st = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(symbol, location));
        slots = checker
          .getPropertiesOfType(st)
          .map((s) => ({ name: s.getName(), description: docs(checker, s, 300) }))
          .sort((a, b) => compare(a.name, b.name));
      }
      continue;
    }
    const react = decls.find((d) => inDir(d, "/node_modules/@types/react/"));
    const set = react && setName(react);
    if (react && decls.every((d) => inDir(d, "/node_modules/@types/react/")) && set) {
      if (!attrs.has(set)) attrs.set(set, new Set());
      attrs.get(set)?.add(symbol.getName());
      continue;
    }
    props.push(buildProp(checker, symbol, decls[0] as ts.Declaration, location));
  }

  const sets = [...attrs.keys()].sort(compare);
  const attributes: Record<string, string[]> = {};
  for (const s of sets) attributes[s] = [...(attrs.get(s) as Set<string>)].sort(compare);
  props.sort((a, b) => compare(a.name, b.name));
  return { props, domAttributeSets: sets, attributes, slots };
}

/** Merge per-component attribute maps into the sorted, unique top-level record. */
export function mergeDomAttributeSets(all: Record<string, string[]>[]): Record<string, string[]> {
  const merged = new Map<string, Set<string>>();
  for (const a of all) {
    for (const [set, names] of Object.entries(a)) {
      if (!merged.has(set)) merged.set(set, new Set());
      for (const n of names) merged.get(set)?.add(n);
    }
  }
  const out: Record<string, string[]> = {};
  for (const k of [...merged.keys()].sort(compare)) out[k] = [...(merged.get(k) as Set<string>)].sort(compare);
  return out;
}
