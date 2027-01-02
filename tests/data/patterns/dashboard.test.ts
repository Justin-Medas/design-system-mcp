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

const raw: unknown = JSON.parse(readFileSync("data/patterns/dashboard.json", "utf8"));
const pattern = Pattern.parse(raw);
const data = loadData("data");

const COMPONENTS = ["AppBar", "Card", "CardContent", "CardHeader", "Chip", "Container", "Grid", "LinearProgress", "Stack", "Table", "TableBody", "TableCell", "TableContainer", "TableHead", "TableRow", "Toolbar", "Typography"];
const TRIGGERS = ["dashboard", "portfolio dashboard", "portfolio overview", "portfolio summary", "holdings", "performance summary", "investment summary", "investments"];
const KEYWORDS = ["portfolio", "holding", "performance", "allocation", "gain", "value"];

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

describe("dashboard pattern", () => {
  it("AC-PAT-1 dashboard passes the schema with the exact name, summary, triggers and keywords", () => {
    expect(Pattern.safeParse(raw).success).toBe(true);
    expect(pattern.id).toBe("dashboard");
    expect(pattern.name).toBe("Portfolio dashboard");
    expect(pattern.summary).toBe("A dashboard with portfolio value, day change and gain summary cards, a holdings table and an allocation breakdown.");
    expect(pattern.status).toBe("approved");
    expect(pattern.reviewedBy).toBe("Justin");
    expect(pattern.reviewedAt).toBe("2026-12-31");
    for (const trigger of TRIGGERS) expect(pattern.triggers).toContain(trigger);
    for (const keyword of KEYWORDS) expect(pattern.keywords).toContain(keyword);
  });

  it("AC-PAT-2 dashboard components equal its MUI imports and include the specs/09 §2.5 list", () => {
    expect(muiNamedImports(pattern.exampleCode)).toEqual([...pattern.components].sort());
    expect([...pattern.components].sort()).toEqual(COMPONENTS);
  });

  it("AC-PAT-3 dashboard exampleCode follows specs/09 §3 rules 1, 2, 3 and 7", () => {
    expect(checkExampleModule(pattern.exampleCode, { exportName: "DashboardPattern", maxLines: 250 })).toEqual([]);
  });

  it("AC-VC-5 dashboard exampleCode has zero validate_code issues", () => {
    expect(validate(pattern.exampleCode, data).issues).toEqual([]);
  });

  it("AC-DATA-4 dashboard exampleCode typechecks in the sandbox", async () => {
    expect(await typecheckFiles({ "dashboard.tsx": pattern.exampleCode })).toEqual({ "dashboard.tsx": [] });
  }, 120000);

  it("AC-RP-1 every dashboard trigger ranks dashboard first against data/", () => {
    for (const trigger of pattern.triggers) {
      const ranked = scorePatterns(trigger, data.indexes.patternTerms);
      expect(ranked[0]?.pattern, trigger).toBe("dashboard");
    }
  });

  it("FR-039-1 dashboard exampleCode has the specs/09 §2.5 essentials", () => {
    const els = elements();
    const find = (name: string) => els.filter((e) => e.name === name);
    const code = pattern.exampleCode;

    const bar = find("AppBar");
    expect(bar).toHaveLength(1);
    expect(find("Toolbar")).toHaveLength(1);
    const title = els.filter((e) => has(e, "component", "h1"));
    expect(title).toHaveLength(1);
    expect(textOf(title[0] as El)).toBe("Portfolio dashboard");

    const titles = find("CardHeader").map((e) => str(e.attrs.get("title")));
    expect(titles).toEqual(["Total value", "Day change", "Total gain", "Holdings", "Allocation"]);

    const headers = find("TableHead")[0] as El;
    const cells: string[] = [];
    t.traverseFast(headers.node, (n) => {
      if (t.isJSXElement(n) && t.isJSXIdentifier(n.openingElement.name, { name: "TableCell" })) {
        cells.push(n.children.map((c) => (t.isJSXText(c) ? c.value.trim() : "")).join(""));
      }
    });
    expect(cells).toEqual(["Symbol", "Name", "Shares", "Price", "Value", "Day change"]);

    const bars = find("LinearProgress");
    expect(bars).toHaveLength(1);
    expect(t.isJSXExpressionContainer(bars[0]?.attrs.get("aria-label"))).toBe(true);
    const vt = bars[0]?.attrs.get("aria-valuetext") as t.JSXExpressionContainer;
    expect(t.isTemplateLiteral(vt.expression)).toBe(true);
    expect((vt.expression as t.TemplateLiteral).quasis.map((q) => q.value.cooked)).toEqual(["", " ", "%"]);
    expect(code).toContain('{ assetClass: "Stocks", percent: 62 }');

    const icons = els.filter((e) => e.name.endsWith("Icon"));
    expect(icons.map((e) => e.name)).toEqual(["ArrowUpwardIcon", "ArrowDownwardIcon"]);
    for (const icon of icons) expect(has(icon, "aria-hidden", "true")).toBe(true);

    const main = find("Container");
    expect(main).toHaveLength(1);
    expect(has(main[0] as El, "component", "main")).toBe(true);

    const within = (outer: El, inner: El) => {
      let found = false;
      t.traverseFast(outer.node, (n) => {
        if (n === inner.node) found = true;
      });
      return found;
    };
    expect(within(bar[0] as El, find("Toolbar")[0] as El)).toBe(true);
    expect(within(find("Toolbar")[0] as El, title[0] as El)).toBe(true);
    const allocation = find("Card").filter((c) => find("CardHeader").some((h) => within(c, h) && str(h.attrs.get("title")) === "Allocation"));
    expect(allocation).toHaveLength(1);
    expect(within(allocation[0] as El, bars[0] as El)).toBe(true);
    for (const inner of [...find("CardHeader"), find("Table")[0] as El]) {
      expect(within(main[0] as El, inner)).toBe(true);
    }
    expect(within(main[0] as El, bar[0] as El)).toBe(false);

    expect(code).toContain('new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })');
  });
});
