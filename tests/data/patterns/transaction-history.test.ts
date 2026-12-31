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

const raw: unknown = JSON.parse(readFileSync("data/patterns/transaction-history.json", "utf8"));
const pattern = Pattern.parse(raw);
const data = loadData("data");

const COMPONENTS = ["Card", "CardContent", "CardHeader", "Chip", "InputAdornment", "Stack", "Table", "TableBody", "TableCell", "TableContainer", "TableHead", "TablePagination", "TableRow", "TableSortLabel", "TextField", "Typography"];
const TRIGGERS = ["transaction history", "recent transactions", "list of transactions", "transactions table", "account activity", "activity history", "statement", "past transactions"];
const KEYWORDS = ["transaction", "date", "filter", "search", "amount", "payment"];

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

const inside = (inner: El, outer: El) => (inner.node.start ?? 0) > (outer.node.start ?? 0) && (inner.node.end ?? 0) < (outer.node.end ?? 0);
const isExprOf = (v: t.JSXAttribute["value"] | undefined, name: string) =>
  t.isJSXExpressionContainer(v) && t.isIdentifier(v.expression) && v.expression.name === name;
const isExprNum = (v: t.JSXAttribute["value"] | undefined, n: number) =>
  t.isJSXExpressionContainer(v) && t.isNumericLiteral(v.expression) && v.expression.value === n;
const deepText = (n: t.Node): string => (t.isJSXText(n) ? n.value.trim() : t.isJSXElement(n) ? n.children.map(deepText).join("") : "");

const textOf = (e: El) => e.node.children.map((c) => (t.isJSXText(c) ? c.value.trim() : "")).join("");

describe("transaction-history pattern", () => {
  it("AC-PAT-1 transaction-history passes the schema with the exact name, summary, triggers and keywords", () => {
    expect(Pattern.safeParse(raw).success).toBe(true);
    expect(pattern.id).toBe("transaction-history");
    expect(pattern.name).toBe("Transaction history");
    expect(pattern.summary).toBe("A filterable table of past transactions with date range, search, amounts and pagination.");
    expect(pattern.status).toBe("approved");
    expect(pattern.reviewedBy).toBe("Justin");
    expect(pattern.reviewedAt).toBe("2026-12-31");
    for (const trigger of TRIGGERS) expect(pattern.triggers).toContain(trigger);
    for (const keyword of KEYWORDS) expect(pattern.keywords).toContain(keyword);
  });

  it("AC-PAT-2 transaction-history components equal its MUI imports and include the specs/09 §2.4 list", () => {
    expect(muiNamedImports(pattern.exampleCode)).toEqual([...pattern.components].sort());
    expect([...pattern.components].sort()).toEqual(COMPONENTS);
  });

  it("AC-PAT-3 transaction-history exampleCode follows specs/09 §3 rules 1, 2, 3 and 7", () => {
    expect(checkExampleModule(pattern.exampleCode, { exportName: "TransactionHistoryPattern", maxLines: 250 })).toEqual([]);
  });

  it("AC-VC-5 transaction-history exampleCode has zero validate_code issues", () => {
    expect(validate(pattern.exampleCode, data).issues).toEqual([]);
  });

  it("AC-DATA-4 transaction-history exampleCode typechecks in the sandbox", async () => {
    expect(await typecheckFiles({ "transaction-history.tsx": pattern.exampleCode })).toEqual({ "transaction-history.tsx": [] });
  }, 120000);

  it("AC-RP-1 every transaction-history trigger ranks transaction-history first against data/", () => {
    for (const trigger of pattern.triggers) {
      const ranked = scorePatterns(trigger, data.indexes.patternTerms);
      expect(ranked[0]?.pattern, trigger).toBe("transaction-history");
    }
  });

  it("FR-038-1 transaction-history exampleCode has the specs/09 §2.4 essentials", () => {
    const els = elements();
    const find = (name: string) => els.filter((e) => e.name === name);
    const code = pattern.exampleCode;
    const fields = find("TextField");

    const search = fields.find((e) => has(e, "label", "Search transactions"));
    expect(search).toBeDefined();
    const adorn = find("InputAdornment");
    expect(adorn).toHaveLength(1);
    expect(inside(adorn[0] as El, search as El)).toBe(true);
    expect(has(adorn[0] as El, "position", "start")).toBe(true);
    expect(code).toContain("startAdornment: (");

    const dates = fields.filter((e) => has(e, "type", "date"));
    expect(dates.map((e) => str(e.attrs.get("label")))).toEqual(["From", "To"]);

    const table = find("Table");
    expect(table).toHaveLength(1);
    expect(has(table[0] as El, "aria-label", "Transactions")).toBe(true);

    const headCells = find("TableHead").flatMap((h) => els.filter((e) => e.name === "TableCell" && (e.node.start ?? 0) > (h.node.start ?? 0) && (e.node.end ?? 0) < (h.node.end ?? 0)));
    expect(headCells.map((c) => deepText(c.node))).toEqual(["Date", "Description", "Category", "Amount"]);
    expect(headCells.map((c) => str(c.attrs.get("align")))).toEqual([undefined, undefined, undefined, "right"]);
    const dateCell = headCells[0] as El;
    expect(isExprOf(dateCell.attrs.get("sortDirection"), "direction")).toBe(true);
    const sortLabels = find("TableSortLabel");
    expect(sortLabels).toHaveLength(1);
    const sortLabel = sortLabels[0] as El;
    expect(inside(sortLabel, dateCell)).toBe(true);
    expect(deepText(sortLabel.node)).toBe("Date");
    expect(sortLabel.attrs.has("active")).toBe(true);
    expect(isExprOf(sortLabel.attrs.get("direction"), "direction")).toBe(true);
    expect(code).toContain('useState<"asc" | "desc">("desc")');

    const pag = find("TablePagination");
    expect(pag).toHaveLength(1);
    expect(code).toContain("const ROWS_PER_PAGE = 10;");
    expect(code).toContain("rowsPerPage={ROWS_PER_PAGE}");

    const empty = find("TableCell").filter((e) => textOf(e) === "No transactions match your filters.");
    expect(empty).toHaveLength(1);
    expect(isExprNum((empty[0] as El).attrs.get("colSpan"), 4)).toBe(true);
    expect(headCells).toHaveLength(4);

    const live = els.filter((e) => has(e, "aria-live", "polite"));
    expect(live).toHaveLength(1);
    // The count itself is a child: the plural ternary also reads filtered.length, so it must not satisfy this.
    const counts = (live[0] as El).node.children.filter(
      (c) => t.isJSXExpressionContainer(c) && t.isMemberExpression(c.expression) && t.isIdentifier(c.expression.object, { name: "filtered" }) && t.isIdentifier(c.expression.property, { name: "length" }),
    );
    expect(counts).toHaveLength(1);
    const chips = find("Chip");
    expect(chips).toHaveLength(1);
    const chip = chips[0] as El;
    const bodyCells = find("TableBody").flatMap((b) => find("TableCell").filter((c) => inside(c, b)));
    expect(bodyCells.some((c) => inside(chip, c))).toBe(true);
    const chipLabel = chip.attrs.get("label");
    expect(t.isJSXExpressionContainer(chipLabel) && t.isMemberExpression(chipLabel.expression) && t.isIdentifier(chipLabel.expression.object, { name: "t" }) && t.isIdentifier(chipLabel.expression.property, { name: "category" })).toBe(true);
    expect(code).toContain('new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })');
    expect(code).toContain('amount < 0 ? "-" : "+"');
  });
});
