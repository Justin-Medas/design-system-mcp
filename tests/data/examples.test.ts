import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { ComponentsFile, Pattern as PatternSchema } from "../../src/data/schemas.js";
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

it("AC-DATA-4 fixture pattern exampleCode typechecks in the sandbox", async () => {
  const ids = ["fixture-sign-in", "fixture-order-form", "fixture-data-table"];
  const files: Record<string, string> = {};
  for (const id of ids) {
    const pattern = PatternSchema.parse(JSON.parse(readFileSync(`tests/fixtures/data/patterns/${id}.json`, "utf8")));
    files[`${id}.tsx`] = pattern.exampleCode;
  }
  const result = await typecheckFiles(files);
  expect(result).toEqual(Object.fromEntries(Object.keys(files).map((name) => [name, []])));
}, 120000);

it("AC-DATA-4 data component examples typecheck in the sandbox", async () => {
  const real = ComponentsFile.parse(JSON.parse(readFileSync("data/components.json", "utf8")));
  const files: Record<string, string> = {};
  for (const component of real.components) {
    component.examples.forEach((example, i) => {
      files[`${component.name}-${i}.tsx`] = example.code;
    });
  }
  const result = await typecheckFiles(files);
  expect(result).toEqual(Object.fromEntries(Object.keys(files).map((name) => [name, []])));
}, 300000);
