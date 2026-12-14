import type { z } from "zod";
import type { ComponentsFile, TokensFile } from "./schemas.js";
import { tokenize } from "../search/normalize.js";
import { parseColor, type PaletteEntry } from "../validate/color.js";

type ComponentsData = z.output<typeof ComponentsFile>;
type TokensData = z.output<typeof TokensFile>;
export type Component = ComponentsData["components"][number];
export type Prop = Component["props"][number];

/** specs/04 §5.4 lookup maps, built once by loadData. */
export interface Indexes {
  readonly componentByLowerName: ReadonlyMap<string, Component>;
  readonly exportNames: ReadonlySet<string>;
  readonly propsByComponent: ReadonlyMap<string, ReadonlyMap<string, Prop>>;
  readonly allowedAttributes: ReadonlyMap<string, ReadonlySet<string>>;
  readonly patternTerms: ReadonlyMap<string, PatternTerms>;
  readonly paletteRgb: readonly PaletteEntry[];
}

/** specs/07 §4.1: normalized triggers in declared order, and the T, K and X token sets of one pattern. */
export interface PatternTerms {
  readonly triggers: readonly string[];
  readonly T: ReadonlySet<string>;
  readonly K: ReadonlySet<string>;
  readonly X: ReadonlySet<string>;
}

/** The fields of a pattern file that scoring reads. */
export interface PatternTermSource {
  readonly id: string;
  readonly name: string;
  readonly summary: string;
  readonly triggers: readonly string[];
  readonly keywords: readonly string[];
}

/** specs/07 §4.1 term sets, built once at load. Triggers are already normalized (05 §3). */
export function buildPatternTerms(
  patterns: readonly PatternTermSource[],
): Map<string, PatternTerms> {
  const terms = new Map<string, PatternTerms>();
  for (const pattern of patterns) {
    const T = new Set(pattern.triggers.flatMap((t) => tokenize(t)));
    const K = new Set(
      pattern.keywords.flatMap((k) => tokenize(k)).filter((w) => !T.has(w)),
    );
    const X = new Set(
      tokenize(`${pattern.name} ${pattern.summary}`).filter(
        (w) => !T.has(w) && !K.has(w),
      ),
    );
    terms.set(pattern.id, { triggers: [...pattern.triggers], T, K, X });
  }
  return terms;
}

// specs/04 §5.4 paletteRgb: light-mode palette tokens whose value is an opaque color, in snapshot order.
export function buildPaletteRgb(
  tokens: TokensData | undefined,
): PaletteEntry[] {
  const entries: PaletteEntry[] = [];
  for (const token of tokens?.modes.light.palette ?? []) {
    const parsed = parseColor(String(token.value));
    if (parsed !== undefined && parsed.alpha >= 1) {
      entries.push({ path: token.path, rgb: parsed.rgb, value: token.value });
    }
  }
  return entries;
}

export function buildIndexes(
  data: { readonly components: ComponentsData; readonly tokens?: TokensData },
  patterns: readonly PatternTermSource[] = [],
): Indexes {
  const file = data.components;
  const componentByLowerName = new Map<string, Component>();
  const propsByComponent = new Map<string, Map<string, Prop>>();
  const allowedAttributes = new Map<string, Set<string>>();

  for (const component of file.components) {
    componentByLowerName.set(component.name.toLowerCase(), component);

    const props = new Map<string, Prop>();
    for (const prop of component.props) {
      props.set(prop.name, prop);
    }
    propsByComponent.set(component.name, props);

    const allowed = new Set<string>(props.keys());
    for (const setName of component.domAttributeSets) {
      for (const attribute of file.domAttributeSets[setName] ?? []) {
        allowed.add(attribute);
      }
    }
    allowedAttributes.set(component.name, allowed);
  }

  return {
    componentByLowerName,
    exportNames: new Set(file.exports),
    propsByComponent,
    allowedAttributes,
    patternTerms: buildPatternTerms(patterns),
    paletteRgb: buildPaletteRgb(data.tokens),
  };
}
