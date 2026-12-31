import { readFileSync } from "node:fs";
import * as t from "@babel/types";
import { parse } from "@babel/parser";
import { describe, expect, it } from "vitest";
import { loadData } from "../../../src/data/load.js";
import { Pattern } from "../../../src/data/schemas.js";
import { scorePatterns } from "../../../src/search/pattern-score.js";
import { validate } from "../../../src/validate/index.js";
import { checkExampleModule, muiNamedImports } from "../../helpers/example-checks.js";
import { typecheckFiles } from "../../helpers/tsc-sandbox.js";

const raw: unknown = JSON.parse(readFileSync("data/patterns/trade-entry.json", "utf8"));
const pattern = Pattern.parse(raw);
const data = loadData("data");

const COMPONENTS = ["Alert", "Button", "Card", "CardContent", "Divider", "FormControl", "InputAdornment", "InputLabel", "MenuItem", "Select", "Stack", "Step", "StepLabel", "Stepper", "TextField", "ToggleButton", "ToggleButtonGroup", "Typography"];
const TRIGGERS = ["trade entry", "place a trade", "place order", "place an order", "buy or sell", "stock order", "order ticket", "trade ticket", "buy stock", "sell stock"];
const KEYWORDS = ["trade", "order", "symbol", "quantity", "limit", "market", "stock", "shares"];

type Attrs = Map<string, t.JSXAttribute["value"]>;
interface El {
  name: string;
  attrs: Attrs;
  node: t.JSXElement;
}

function elements(): El[] {
  const ast = parse(pattern.exampleCode, { sourceType: "module", plugins: ["jsx", "typescript"] });
  const out: El[] = [];
  const visit = (node: unknown): void => {
    if (Array.isArray(node)) return node.forEach(visit);
    if (!node || typeof node !== "object") return;
    const n = node as t.Node;
    if (t.isJSXElement(n) && t.isJSXIdentifier(n.openingElement.name)) {
      const attrs: Attrs = new Map();
      for (const a of n.openingElement.attributes) {
        if (t.isJSXAttribute(a) && t.isJSXIdentifier(a.name)) attrs.set(a.name.name, a.value);
      }
      out.push({ name: n.openingElement.name.name, attrs, node: n });
    }
    for (const key of t.VISITOR_KEYS[n.type] ?? []) visit((n as unknown as Record<string, unknown>)[key]);
  };
  visit(ast.program);
  return out;
}

const str = (v: t.JSXAttribute["value"] | undefined) => (t.isStringLiteral(v) ? v.value : undefined);
const has = (e: El, name: string, value: string) => str(e.attrs.get(name)) === value;

const textOf = (e: El) => e.node.children.map((c) => (t.isJSXText(c) ? c.value.trim() : "")).join("");

describe("trade-entry pattern", () => {
  it("AC-PAT-1 trade-entry passes the schema with the exact name, summary, triggers and keywords", () => {
    expect(Pattern.safeParse(raw).success).toBe(true);
    expect(pattern.id).toBe("trade-entry");
    expect(pattern.name).toBe("Trade entry");
    expect(pattern.summary).toBe("An order ticket form for symbol, buy or sell, quantity and order type, with a review step before the order is placed.");
    expect(pattern.status).toBe("draft");
    for (const trigger of TRIGGERS) expect(pattern.triggers).toContain(trigger);
    for (const keyword of KEYWORDS) expect(pattern.keywords).toContain(keyword);
  });

  it("AC-PAT-2 trade-entry components equal its MUI imports and include the specs/09 §2.3 list", () => {
    expect(muiNamedImports(pattern.exampleCode)).toEqual([...pattern.components].sort());
    expect([...pattern.components].sort()).toEqual(COMPONENTS);
  });

  it("AC-PAT-3 trade-entry exampleCode follows specs/09 §3 rules 1, 2, 3 and 7", () => {
    expect(checkExampleModule(pattern.exampleCode, { exportName: "TradeEntryPattern", maxLines: 250 })).toEqual([]);
  });

  it("AC-VC-5 trade-entry exampleCode has zero validate_code issues", () => {
    expect(validate(pattern.exampleCode, data).issues).toEqual([]);
  });

  it("AC-DATA-4 trade-entry exampleCode typechecks in the sandbox", async () => {
    expect(await typecheckFiles({ "trade-entry.tsx": pattern.exampleCode })).toEqual({ "trade-entry.tsx": [] });
  }, 120000);

  it("AC-RP-1 every trade-entry trigger ranks trade-entry first against data/", () => {
    for (const trigger of pattern.triggers) {
      const ranked = scorePatterns(trigger, data.indexes.patternTerms);
      expect(ranked[0]?.pattern, trigger).toBe("trade-entry");
    }
  });

  it("FR-037-1 trade-entry exampleCode has the specs/09 §2.3 essentials", () => {
    const els = elements();
    const find = (name: string) => els.filter((e) => e.name === name);
    const code = pattern.exampleCode;

    expect(find("Stepper")).toHaveLength(1);
    expect(code).toContain('const STEPS = ["Order details", "Review"]');
    expect(find("Step")).toHaveLength(1);
    expect(find("StepLabel")).toHaveLength(1);

    const fields = find("TextField");
    const symbolField = fields.find((e) => has(e, "label", "Symbol"));
    expect(symbolField).toBeDefined();
    expect(code).toContain("e.target.value.toUpperCase()");
    const qty = fields.find((e) => has(e, "type", "number") && has(e, "label", "Quantity (shares)"));
    expect(qty).toBeDefined();
    expect(code).toContain('{ min: 1, inputMode: "numeric" }');

    const group = find("ToggleButtonGroup");
    expect(group).toHaveLength(1);
    expect(has(group[0] as El, "aria-label", "Order side")).toBe(true);
    expect(group[0]?.attrs.has("exclusive")).toBe(true);
    const toggles = find("ToggleButton");
    expect(toggles.map(textOf)).toEqual(["Buy", "Sell"]);

    expect(find("Select")).toHaveLength(1);
    expect(find("MenuItem").map(textOf)).toEqual(["Market", "Limit", "Stop"]);

    const adorn = find("InputAdornment");
    expect(adorn).toHaveLength(1);
    expect(textOf(adorn[0] as El)).toBe("$");
    expect(code).toContain('`${orderType === "stop" ? "Stop" : "Limit"} price (USD)`');
    const priceField = fields.find((e) => {
      const v = e.attrs.get("label");
      return t.isJSXExpressionContainer(v) && t.isIdentifier(v.expression, { name: "priceLabel" });
    });
    expect(priceField).toBeDefined();
    const slotSrc = (n: El) => {
      const v = n.attrs.get("slotProps");
      return t.isJSXExpressionContainer(v) ? code.slice(v.start ?? 0, v.end ?? 0) : "";
    };
    expect(slotSrc(priceField as El)).toContain('startAdornment: <InputAdornment position="start">$</InputAdornment>');
    expect(code).toMatch(/const priceLabel = `\$\{orderType === "stop" \? "Stop" : "Limit"\} price \(USD\)`;/);

    // Validation messages are gated on touched state, so an emptied field still shows its message.
    const src = (e: El, name: string) => {
      const v = e.attrs.get(name);
      return t.isJSXExpressionContainer(v) ? code.slice(v.start ?? 0, v.end ?? 0) : "";
    };
    const qtyField = qty as El;
    const gated: [El, string][] = [[symbolField as El, "symbol"], [qtyField, "quantity"], [priceField as El, "price"]];
    for (const [field, key] of gated) {
      expect(src(field, "error"), key).toBe(`{touched.${key} && Boolean(errors.${key})}`);
      expect(src(field, "helperText"), key).toContain(`touched.${key} && errors.${key} ?`);
      expect(src(field, "onBlur"), key).toBe(`{() => touch("${key}")}`);
      expect(src(field, "helperText"), key).not.toContain(".length > 0");
    }
    expect(code).toContain("{needsPrice && (");

    expect(find("Button").map(textOf)).toEqual(["Review order", "Edit", "Place order"]);
    const success = find("Alert");
    expect(success).toHaveLength(1);
    expect(has(success[0] as El, "severity", "success")).toBe(true);
    expect(code).toContain("alertRef.current?.focus()");

    expect(code).toContain('new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })');
  });
});
