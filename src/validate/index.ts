import type { JSXOpeningElement } from "@babel/types";
import type { DataSet } from "../data/load.js";
import { buildBindings, resolveElement, type Bindings, type ElementName } from "./bindings.js";
import { finalize, type Issue, type ValidationResult } from "./issues.js";
import { parse } from "./parse.js";
import { a11yIconButtonLabel } from "./rules/a11y-icon-button-label.js";
import { a11yMissingLabel } from "./rules/a11y-missing-label.js";
import { hardcodedColor } from "./rules/hardcoded-color.js";
import { hardcodedSpacing } from "./rules/hardcoded-spacing.js";
import { invalidVariant } from "./rules/invalid-variant.js";
import { unknownComponent } from "./rules/unknown-component.js";
import { unknownProp } from "./rules/unknown-prop.js";
import { walk, type Visitor, type VisitorMap } from "./walk.js";

// What a rule gets when it is created (specs/06 §2).
export interface RuleContext {
  readonly data: DataSet;
  readonly bindings: Bindings;
  readonly resolve: (name: JSXOpeningElement["name"]) => ElementName | undefined;
  readonly report: (issue: Issue) => void;
}

// A rule is a name plus visitors created from its context. Visitors run in the single walk.
export interface Rule {
  readonly name: string;
  readonly visitors: (context: RuleContext) => VisitorMap;
}

export const RULES: readonly Rule[] = [unknownComponent, unknownProp, invalidVariant, hardcodedColor, hardcodedSpacing, a11yMissingLabel, a11yIconButtonLabel];

// specs/06 §2: parse, bindings, one walk with every rule's visitors, finalize.
// A rule that throws is not caught here (the tool maps it to INTERNAL).
export function validate(code: string, data: DataSet, rules: readonly Rule[] = RULES): ValidationResult {
  const muiVersion = data.components.meta.muiVersion;
  const parsed = parse(code);
  if (!parsed.ok) return finalize([parsed.issue], muiVersion);

  const bindings = buildBindings(parsed.ast);
  const issues: Issue[] = [];
  const context: RuleContext = {
    data,
    bindings,
    resolve: (name) => resolveElement(name, bindings, data.indexes),
    report: (issue) => {
      issues.push(issue);
    },
  };

  const merged: Record<string, Visitor[]> = {};
  for (const rule of rules) {
    for (const [type, visitors] of Object.entries(rule.visitors(context))) {
      merged[type] = [...(merged[type] ?? []), ...(visitors ?? [])];
    }
  }
  walk(parsed.ast, merged);

  return finalize(issues, muiVersion);
}
