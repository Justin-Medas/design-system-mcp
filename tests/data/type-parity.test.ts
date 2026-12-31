import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { typecheckFiles } from "../helpers/tsc-sandbox.js";

interface SnapshotProp {
  name: string;
  type: string;
  values?: string[];
}
interface SnapshotComponent {
  name: string;
  props: SnapshotProp[];
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const COMPONENTS = ["Button", "TextField", "Select", "Table", "Card", "Dialog", "AppBar"];

const snapshot = JSON.parse(
  await readFile(path.join(root, "data", "components.json"), "utf8"),
) as { components: SnapshotComponent[] };

function component(name: string): SnapshotComponent {
  const found = snapshot.components.find((c) => c.name === name);
  if (!found) throw new Error(`component ${name} missing from data/components.json`);
  return found;
}

/** Generates the AC-GEN-2 file for one snapshot component (08 §4.4 rules for `false`). */
function parityFile(c: SnapshotComponent): string {
  const props = `${c.name}Props`;
  const lines = [`import type { ${props} } from "@mui/material/${c.name}";`, `type Never<T extends never> = T;`];
  c.props.forEach((p, i) => {
    const access = `${props}[${JSON.stringify(p.name)}]`;
    lines.push(`type _p${i} = ${access};`);
    if (!p.values) return;
    const members = p.values.map((v) => JSON.stringify(v));
    if (p.type.split("|").map((s) => s.trim()).includes("false")) members.push("false");
    const union = members.join(" | ");
    p.values.forEach((v, j) => {
      lines.push(`const _v${i}_${j}: NonNullable<${access}> = ${JSON.stringify(v)};`);
    });
    lines.push(`type _x${i} = Never<Exclude<NonNullable<${access}>, ${union}>>;`);
  });
  lines.push("export {};");
  return lines.join("\n") + "\n";
}

describe("AC-GEN-2 type parity", () => {
  it("AC-GEN-2 snapshot props and values typecheck against MUI's Props types", async () => {
    const files: Record<string, string> = {};
    for (const name of COMPONENTS) files[`${name}.tsx`] = parityFile(component(name));
    const r = await typecheckFiles(files);
    const expected = Object.fromEntries(Object.keys(files).map((f) => [f, []]));
    expect(r).toEqual(expected);
  }, 60000);

  it("AC-GEN-2 the control file with a made-up prop fails", async () => {
    const control = `import type { ButtonProps } from "@mui/material/Button";
type _ = ButtonProps["notARealProp"];
export {};
`;
    const r = await typecheckFiles({ "control.tsx": control });
    const diagnostics = r["control.tsx"] ?? [];
    expect(diagnostics.map((d) => [d.file, d.line, d.column, d.message.split(" & ")[0]])).toEqual([
      ["control.tsx", 2, 22, "Property 'notARealProp' does not exist on type 'ButtonOwnProps"],
    ]);
  }, 60000);
});
