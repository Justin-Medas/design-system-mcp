import { runInNewContext } from "node:vm";
import ts from "typescript";

export interface Node {
  type: unknown;
  props: Record<string, unknown>;
}

/** Test-only harness: runs an example component with stand-in React hooks and MUI components. */
export function createHarness(code: string) {
  const js = ts.transpileModule(code, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const states: unknown[] = [];
  let cursor = 0;
  const useState = (initial: unknown) => {
    const i = cursor++;
    if (!(i in states)) states[i] = initial;
    const set = (v: unknown) => {
      states[i] = typeof v === "function" ? (v as (p: unknown) => unknown)(states[i]) : v;
    };
    return [states[i], set];
  };
  const react = { useState, useRef: () => ({ current: null }), useEffect: () => undefined };
  const jsx = (type: unknown, props: Record<string, unknown>): Node => ({ type, props });
  const mui = new Proxy({}, { get: (_t, name) => (name === "__esModule" ? false : String(name)) });
  const req = (id: string): unknown => {
    if (id === "react") return react;
    if (id === "react/jsx-runtime") return { jsx, jsxs: jsx };
    if (id === "@mui/material") return mui;
    throw new Error(`unexpected import ${id}`);
  };
  const mod: { exports: { default?: () => Node } } = { exports: {} };
  runInNewContext(js, { require: req, module: mod, exports: mod.exports });
  const component = mod.exports.default as () => Node;
  const render = (): Node => {
    cursor = 0;
    return component();
  };
  return { render };
}

export function findAll(node: unknown, pred: (n: Node) => boolean, out: Node[] = []): Node[] {
  if (Array.isArray(node)) {
    node.forEach((c) => findAll(c, pred, out));
  } else if (node && typeof node === "object") {
    const n = node as Node;
    if (pred(n)) out.push(n);
    findAll(n.props.children, pred, out);
    for (const key of ["control"]) findAll(n.props[key], pred, out);
  }
  return out;
}

export function textOf(node: unknown): string {
  if (typeof node === "string") return node;
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (node && typeof node === "object") return textOf((node as Node).props.children);
  return "";
}
