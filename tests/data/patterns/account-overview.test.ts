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

const raw: unknown = JSON.parse(readFileSync("data/patterns/account-overview.json", "utf8"));
const pattern = Pattern.parse(raw);
const data = loadData("data");

const COMPONENTS = ["Button", "Card", "CardActions", "CardContent", "Container", "Divider", "Grid", "Stack", "Typography"];
const TRIGGERS = ["account overview", "account summary", "account balances", "balances overview", "checking and savings", "my accounts", "accounts list", "bank accounts"];
const KEYWORDS = ["balance", "checking", "savings", "available", "deposit"];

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

describe("account-overview pattern", () => {
  it("AC-PAT-1 account-overview passes the schema with the exact name, summary, triggers and keywords", () => {
    expect(Pattern.safeParse(raw).success).toBe(true);
    expect(pattern.id).toBe("account-overview");
    expect(pattern.name).toBe("Account overview");
    expect(pattern.summary).toBe("Cards that show each account's name, masked number, current and available balance, with links to account details.");
    expect(pattern.status).toBe("approved");
    expect(pattern.reviewedBy).toBe("Justin");
    expect(pattern.reviewedAt).toBe("2026-12-31");
    for (const trigger of TRIGGERS) expect(pattern.triggers).toContain(trigger);
    for (const keyword of KEYWORDS) expect(pattern.keywords).toContain(keyword);
  });

  it("AC-PAT-2 account-overview components equal its MUI imports and include the specs/09 §2.2 list", () => {
    expect(muiNamedImports(pattern.exampleCode)).toEqual([...pattern.components].sort());
    expect([...pattern.components].sort()).toEqual(COMPONENTS);
  });

  it("AC-PAT-3 account-overview exampleCode follows specs/09 §3 rules 1, 2, 3 and 7", () => {
    expect(checkExampleModule(pattern.exampleCode, { exportName: "AccountOverviewPattern", maxLines: 250 })).toEqual([]);
  });

  it("AC-VC-5 account-overview exampleCode has zero validate_code issues", () => {
    expect(validate(pattern.exampleCode, data).issues).toEqual([]);
  });

  it("AC-DATA-4 account-overview exampleCode typechecks in the sandbox", async () => {
    expect(await typecheckFiles({ "account-overview.tsx": pattern.exampleCode })).toEqual({ "account-overview.tsx": [] });
  }, 120000);

  it("AC-RP-1 every account-overview trigger ranks account-overview first against data/", () => {
    for (const trigger of pattern.triggers) {
      const ranked = scorePatterns(trigger, data.indexes.patternTerms);
      expect(ranked[0]?.pattern, trigger).toBe("account-overview");
    }
  });

  it("FR-036-1 account-overview exampleCode has the specs/09 §2.2 essentials", () => {
    const els = elements();
    const find = (name: string) => els.filter((e) => e.name === name);
    const code = pattern.exampleCode;

    const h1 = els.filter((e) => has(e, "component", "h1"));
    expect(h1).toHaveLength(1);
    expect(h1[0]?.name).toBe("Typography");
    const h2 = els.filter((e) => has(e, "component", "h2"));
    expect(h2).toHaveLength(1);
    expect(h2[0]?.name).toBe("Typography");
    const isMember = (n: t.Node | undefined, obj: string, prop: string) =>
      t.isMemberExpression(n) && t.isIdentifier(n.object, { name: obj }) && t.isIdentifier(n.property, { name: prop });
    expect(
      h2[0]?.node.children.some((c) => t.isJSXExpressionContainer(c) && isMember(c.expression, "account", "name")),
    ).toBe(true);

    const masked = els.filter(
      (e) =>
        e.node.children.some((c) => t.isJSXText(c) && c.value.includes("•••• ")) &&
        e.node.children.some((c) => t.isJSXExpressionContainer(c) && isMember(c.expression, "account", "lastFour")),
    );
    expect(masked).toHaveLength(1);
    expect(masked[0]?.name).toBe("Typography");
    expect(has(masked[0] as El, "role", "img")).toBe(true);
    const maskedLabel = masked[0]?.attrs.get("aria-label");
    expect(t.isJSXExpressionContainer(maskedLabel)).toBe(true);
    const ml = (maskedLabel as t.JSXExpressionContainer).expression as t.TemplateLiteral;
    expect(t.isTemplateLiteral(ml)).toBe(true);
    expect(ml.quasis.map((q) => q.value.cooked)).toEqual(["Account ending in ", ""]);
    expect(isMember(ml.expressions[0], "account", "lastFour")).toBe(true);
    expect(code).toContain('lastFour: "1234"');

    const grid = find("Grid");
    const container = grid.find((e) => e.attrs.has("container"));
    expect(container).toBeDefined();
    const card = find("Card");
    expect(card).toHaveLength(1);
    const contains = (outer: El, inner: El) => {
      let found = false;
      t.traverseFast(outer.node, (n) => {
        if (n === inner.node) found = true;
      });
      return found && outer.node !== inner.node;
    };
    const item = grid.find((e) => !e.attrs.has("container") && contains(e, card[0] as El));
    expect(item).toBeDefined();
    expect(contains(container as El, item as El)).toBe(true);
    const size = (item as El).attrs.get("size");
    expect(t.isJSXExpressionContainer(size) && t.isObjectExpression(size.expression)).toBe(true);
    const props = ((size as t.JSXExpressionContainer).expression as t.ObjectExpression).properties.map((p) =>
      t.isObjectProperty(p) && t.isIdentifier(p.key) && t.isNumericLiteral(p.value) ? [p.key.name, p.value.value] : [],
    );
    expect(props).toEqual([["xs", 12], ["md", 6]]);

    const actions = find("CardActions");
    expect(actions).toHaveLength(1);
    const buttons = find("Button");
    expect(buttons.map(textOf)).toEqual(["View details", "Transfer"]);
    const labels = buttons.map((b) => {
      const label = b.attrs.get("aria-label");
      expect(t.isJSXExpressionContainer(label) && t.isTemplateLiteral(label.expression)).toBe(true);
      const tl = (label as t.JSXExpressionContainer).expression as t.TemplateLiteral;
      expect(tl.expressions).toHaveLength(1);
      expect(isMember(tl.expressions[0], "account", "name")).toBe(true);
      return tl.quasis.map((q) => q.value.cooked).join("${account.name}");
    });
    expect(labels).toEqual(["View details for ${account.name}", "Transfer from ${account.name}"]);

    expect(code).toContain('new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })');
    expect(code).toContain('" (overdrawn)"');
  });
});
