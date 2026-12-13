import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { Pattern } from "../../../src/data/schemas.js";
import { muiNamedImports } from "../../helpers/example-checks.js";

const load = (id: string) =>
  Pattern.parse(JSON.parse(readFileSync(`tests/fixtures/data/patterns/${id}.json`, "utf8")));

it("FR-011-2 fixture patterns have the specs/07 §4.6 scoring fields", () => {
  expect(pick(load("fixture-sign-in"))).toEqual({
    id: "fixture-sign-in",
    name: "Sign-in form",
    summary: "A centered card with email and password fields and a primary submit button.",
    status: "draft",
    triggers: ["sign in", "log in", "login", "sign in form", "login page"],
    keywords: ["auth", "password", "email", "credentials"],
  });
  expect(pick(load("fixture-order-form"))).toEqual({
    id: "fixture-order-form",
    name: "Order form",
    summary: "A compact form to choose an instrument, side, quantity and order type before submitting.",
    status: "draft",
    triggers: ["order form", "place an order", "buy or sell", "order entry", "new order"],
    keywords: ["quantity", "trade", "side", "instrument"],
  });
  expect(pick(load("fixture-data-table"))).toEqual({
    id: "fixture-data-table",
    name: "Data table",
    summary: "A card with a title, a row of actions and a table of records.",
    status: "draft",
    triggers: ["data table", "table of records", "list of items", "records list", "item table"],
    keywords: ["rows", "columns", "records", "sort"],
  });
});

it("FR-011-3 fixture pattern components equal their MUI imports", () => {
  const expected: Record<string, string[]> = {
    "fixture-sign-in": ["Button", "Card", "Checkbox", "FormControlLabel", "Stack", "TextField"],
    "fixture-order-form": ["Button", "InputLabel", "MenuItem", "Select", "Stack", "TextField"],
    "fixture-data-table": ["Card", "IconButton", "Stack", "Tooltip", "Typography"],
  };
  for (const [id, components] of Object.entries(expected)) {
    const pattern = load(id);
    expect(pattern.components, id).toEqual(components);
    expect(muiNamedImports(pattern.exampleCode), id).toEqual(components);
  }
});

function pick(p: ReturnType<typeof load>) {
  return {
    id: p.id,
    name: p.name,
    summary: p.summary,
    status: p.status,
    triggers: p.triggers,
    keywords: p.keywords,
  };
}
