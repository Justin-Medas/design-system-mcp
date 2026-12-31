import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { loadData } from "../../src/data/load.js";
import { ComponentsFile, Pattern as PatternSchema } from "../../src/data/schemas.js";
import { validate } from "../../src/validate/index.js";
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

it("AC-DATA-5 every component example in data/ has zero validate_code issues", () => {
  const data = loadData("data");
  const failures: Record<string, unknown[]> = {};
  let checked = 0;
  for (const component of data.components.components) {
    component.examples.forEach((example, i) => {
      checked += 1;
      const result = validate(example.code, data);
      if (result.issues.length > 0) failures[`${component.name}-${i}`] = result.issues;
    });
  }
  expect(checked).toBeGreaterThan(0);
  expect(failures).toEqual({});
});

it("AC-DATA-5 every fixture pattern exampleCode has zero validate_code issues", () => {
  const data = loadData("tests/fixtures/data");
  const ids = ["fixture-sign-in", "fixture-order-form", "fixture-data-table"];
  const failures: Record<string, unknown[]> = {};
  for (const id of ids) {
    const pattern = PatternSchema.parse(JSON.parse(readFileSync(`tests/fixtures/data/patterns/${id}.json`, "utf8")));
    const result = validate(pattern.exampleCode, data);
    if (result.issues.length > 0) failures[id] = result.issues;
  }
  expect(Object.keys(failures)).toEqual([]);
});
