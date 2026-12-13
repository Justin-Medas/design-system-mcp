import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { ComponentsFile } from "../../src/data/schemas.js";
import { typecheckFiles } from "../helpers/tsc-sandbox.js";

const fixture = ComponentsFile.parse(JSON.parse(readFileSync("tests/fixtures/data/components.json", "utf8")));

it("AC-DATA-4 fixture component examples typecheck in the sandbox", async () => {
  const files: Record<string, string> = {};
  for (const component of fixture.components) {
    component.examples.forEach((example, i) => {
      files[`${component.name}-${i}.tsx`] = example.code;
    });
  }
  const result = await typecheckFiles(files);
  expect(result).toEqual(Object.fromEntries(Object.keys(files).map((name) => [name, []])));
}, 120000);
