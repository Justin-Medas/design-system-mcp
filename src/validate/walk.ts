import { VISITOR_KEYS, type Node } from "@babel/types";

// A visitor gets the node and its ancestors, ordered from the root down to the parent.
export type Visitor = (node: Node, ancestors: readonly Node[]) => void;

// Visitors keyed by node type (for example "JSXAttribute").
export type VisitorMap = Partial<Record<Node["type"], readonly Visitor[]>>;

// One walk over the AST using VISITOR_KEYS from @babel/types. Every node
// reachable through those keys is visited exactly once, parents before children.
export function walk(root: Node, visitors: VisitorMap): void {
  const ancestors: Node[] = [];

  const visit = (node: Node): void => {
    for (const visitor of visitors[node.type] ?? []) {
      visitor(node, [...ancestors]);
    }
    ancestors.push(node);
    for (const key of VISITOR_KEYS[node.type] ?? []) {
      const child = (node as unknown as Record<string, unknown>)[key];
      if (Array.isArray(child)) {
        for (const item of child) {
          if (isNode(item)) visit(item);
        }
      } else if (isNode(child)) {
        visit(child);
      }
    }
    ancestors.pop();
  };

  visit(root);
}

function isNode(value: unknown): value is Node {
  return typeof value === "object" && value !== null && typeof (value as { type?: unknown }).type === "string";
}
