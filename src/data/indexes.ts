import type { z } from "zod";
import type { ComponentsFile } from "./schemas.js";

type ComponentsData = z.output<typeof ComponentsFile>;
export type Component = ComponentsData["components"][number];
export type Prop = Component["props"][number];

/** specs/04 §5.4 lookup maps, built once by loadData. */
export interface Indexes {
  readonly componentByLowerName: ReadonlyMap<string, Component>;
  readonly exportNames: ReadonlySet<string>;
  readonly propsByComponent: ReadonlyMap<string, ReadonlyMap<string, Prop>>;
  readonly allowedAttributes: ReadonlyMap<string, ReadonlySet<string>>;
}

export function buildIndexes(data: { readonly components: ComponentsData }): Indexes {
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
  };
}
