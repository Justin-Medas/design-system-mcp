import { readFileSync } from "node:fs";
import * as t from "@babel/types";
import { parse } from "@babel/parser";
import { describe, expect, it } from "vitest";
import { loadData } from "../../../src/data/load.js";
import { Pattern } from "../../../src/data/schemas.js";
import { scorePatterns } from "../../../src/search/pattern-score.js";
import { validate } from "../../../src/validate/index.js";
import { checkExampleModule, muiNamedImports } from "../../helpers/example-checks.js";
import { createHarness, findAll, textOf, type Node } from "../../helpers/render-example.js";
import { typecheckFiles } from "../../helpers/tsc-sandbox.js";

const raw: unknown = JSON.parse(readFileSync("data/patterns/login.json", "utf8"));
const pattern = Pattern.parse(raw);
const data = loadData("data");

const COMPONENTS = ["Alert", "Button", "Card", "CardContent", "Checkbox", "Container", "FormControlLabel", "Link", "Stack", "TextField", "Typography"];
const TRIGGERS = ["login", "log in", "sign in", "signin", "login screen", "sign in form", "user login", "authentication", "remember me", "password login"];
const KEYWORDS = ["auth", "credentials", "email", "password", "session"];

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
const exprNum = (v: t.JSXAttribute["value"] | undefined) =>
  t.isJSXExpressionContainer(v) && t.isNumericLiteral(v.expression) ? v.expression.value : undefined;
const has = (e: El, name: string, value: string) => str(e.attrs.get(name)) === value;

describe("login pattern", () => {
  it("AC-PAT-1 login passes the schema with the exact name, summary, triggers and keywords", () => {
    expect(Pattern.safeParse(raw).success).toBe(true);
    expect(pattern.id).toBe("login");
    expect(pattern.name).toBe("Login");
    expect(pattern.summary).toBe("A centered sign-in card with email and password fields, a remember me option and a primary sign in button.");
    expect(pattern.status).toBe("draft");
    for (const trigger of TRIGGERS) expect(pattern.triggers).toContain(trigger);
    for (const keyword of KEYWORDS) expect(pattern.keywords).toContain(keyword);
  });

  it("AC-PAT-2 login components equal its MUI imports and include the specs/09 §2.1 list", () => {
    expect(muiNamedImports(pattern.exampleCode)).toEqual([...pattern.components].sort());
    expect([...pattern.components].sort()).toEqual(COMPONENTS);
  });

  it("AC-PAT-3 login exampleCode follows specs/09 §3 rules 1, 2, 3 and 7", () => {
    expect(checkExampleModule(pattern.exampleCode, { exportName: "LoginPattern", maxLines: 250 })).toEqual([]);
  });

  it("AC-VC-5 login exampleCode has zero validate_code issues", () => {
    expect(validate(pattern.exampleCode, data).issues).toEqual([]);
  });

  it("AC-DATA-4 login exampleCode typechecks in the sandbox", async () => {
    expect(await typecheckFiles({ "login.tsx": pattern.exampleCode })).toEqual({ "login.tsx": [] });
  }, 120000);

  it("AC-RP-1 every login trigger ranks login first against data/", () => {
    for (const trigger of pattern.triggers) {
      const ranked = scorePatterns(trigger, data.indexes.patternTerms);
      expect(ranked[0]?.pattern, trigger).toBe("login");
    }
  });

  it("FR-035-1 login exampleCode has the specs/09 §2.1 essentials", () => {
    const els = elements();
    const find = (name: string) => els.filter((e) => e.name === name);
    const form = els.filter((e) => e.name === "form");
    expect(form).toHaveLength(1);
    expect(form[0]?.attrs.has("onSubmit")).toBe(true);

    const h1 = els.filter((e) => has(e, "component", "h1"));
    expect(h1).toHaveLength(1);
    expect(h1[0]?.name).toBe("Typography");
    expect(has(h1[0] as El, "variant", "h5")).toBe(true);

    expect(find("Container").some((e) => has(e, "maxWidth", "xs"))).toBe(true);
    expect(find("Stack").some((e) => exprNum(e.attrs.get("spacing")) === 2)).toBe(true);
    expect(find("TextField").some((e) => has(e, "type", "email") && has(e, "autoComplete", "email"))).toBe(true);
    expect(find("TextField").some((e) => has(e, "type", "password") && has(e, "autoComplete", "current-password"))).toBe(true);

    const control = find("FormControlLabel")[0]?.attrs.get("control");
    expect(t.isJSXExpressionContainer(control) && t.isJSXElement(control.expression) && t.isJSXIdentifier(control.expression.openingElement.name, { name: "Checkbox" })).toBe(true);

    expect(find("Button").some((e) => has(e, "variant", "contained") && e.attrs.has("fullWidth"))).toBe(true);
    const link = find("Link").find((e) => e.node.children.some((c) => t.isJSXText(c) && c.value.trim() === "Forgot password?"));
    expect(link).toBeDefined();
    expect(find("Alert").some((e) => has(e, "role", "alert"))).toBe(true);
  });

  it("FR-035-2 login refocuses the error Alert on every failed attempt via a counter", () => {
    const code = pattern.exampleCode;
    expect(code).toContain("useState<number>(0)");
    expect(code).toContain("}, [failedAttempts]);");
    expect(code).toContain("(previous) => previous + 1");
    expect(code).toContain("failedAttempts > 0 && (");
    expect(code).not.toContain("setFailed(");
  });

  const CREDS = {
    valid: ["alex@example.com", "correct-horse"],
    badEmail: ["nope", "correct-horse"],
    noPassword: ["alex@example.com", ""],
    both: ["nope", ""],
    wrong: ["alex@example.com", "wrong-pass"],
  } as const;
  type Step = keyof typeof CREDS;

  function session() {
    const h = createHarness(pattern.exampleCode);
    let tree = h.render();
    const field = (label: string) => findAll(tree, (n) => n.type === "TextField" && n.props.label === label)[0] as Node;
    const submit = (step: Step) => {
      const [email, password] = CREDS[step];
      (field("Email").props.onChange as (e: unknown) => void)({ target: { value: email } });
      tree = h.render();
      (field("Password").props.onChange as (e: unknown) => void)({ target: { value: password } });
      tree = h.render();
      const form = findAll(tree, (n) => n.type === "form")[0] as Node;
      (form.props.onSubmit as (e: unknown) => void)({ preventDefault: () => undefined });
      tree = h.render();
      return tree;
    };
    return { submit, field };
  }
  const success = (tree: Node) =>
    findAll(tree, (n) => n.type === "Alert" && n.props.severity === "success" && textOf(n) === "You are signed in.");
  const errorAlerts = (tree: Node) => findAll(tree, (n) => n.type === "Alert" && n.props.role === "alert");

  it("FR-072-1 a submit that does not sign in removes the success Alert", () => {
    const s = session();
    expect(success(s.submit("valid"))).toHaveLength(1);
    expect(errorAlerts(s.submit("valid"))).toHaveLength(0);

    for (const step of ["badEmail", "noPassword", "wrong"] as const) {
      const s2 = session();
      expect(success(s2.submit("valid"))).toHaveLength(1);
      const tree = s2.submit(step);
      expect(success(tree), step).toHaveLength(0);
      if (step === "badEmail") {
        expect(s2.field("Email").props.error).toBe(true);
        expect(s2.field("Email").props.helperText).toBe("Enter a valid email address.");
      } else if (step === "noPassword") {
        expect(s2.field("Password").props.error).toBe(true);
        expect(s2.field("Password").props.helperText).toBe("Enter your password.");
      } else {
        expect(errorAlerts(tree)).toHaveLength(1);
      }
    }
  });

  it("FR-072-2 the success Alert never shows with a field error", () => {
    const steps = Object.keys(CREDS) as Step[];
    let sequences = 0;
    let successSeen = 0;
    const run = (seq: Step[]) => {
      const s = session();
      for (const step of seq) {
        const tree = s.submit(step);
        const fields = findAll(tree, (n) => n.type === "TextField");
        expect(fields).toHaveLength(2);
        const hasFieldError = fields.some((f) => f.props.error === true || f.props.helperText !== "");
        if (success(tree).length > 0) {
          successSeen++;
          expect(hasFieldError, seq.join(",")).toBe(false);
        }
      }
      sequences++;
    };
    const walk = (seq: Step[]) => {
      if (seq.length > 0) run(seq);
      if (seq.length < 3) for (const st of steps) walk([...seq, st]);
    };
    walk([]);
    expect(sequences).toBe(5 + 25 + 125);
    expect(successSeen).toBeGreaterThan(0);
  });
});
