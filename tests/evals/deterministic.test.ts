import { resolve } from "node:path";
import type { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { createTheme } from "@mui/material/styles";
import { afterEach, describe, expect, it } from "vitest";
import { loadData } from "../../src/data/load.js";
import {
  connectMemory,
  type MemoryConnection,
} from "../helpers/memory-client.js";

const data = loadData(resolve("data"));
const logger = {
  error: () => undefined,
  warn: () => undefined,
  info: () => undefined,
  debug: () => undefined,
};
const connections: MemoryConnection[] = [];
afterEach(async () => {
  for (const c of connections.splice(0)) await c.close();
});
async function connect(): Promise<Client> {
  const c = await connectMemory({ data, logger });
  connections.push(c);
  return c.client;
}

type Args = Record<string, unknown>;
interface Issue {
  rule: string;
  severity: string;
  line: number;
  column: number;
  fix?: string;
}
async function call(client: Client, name: string, args: Args) {
  return client.callTool({ name, arguments: args });
}
function structured(result: unknown): Record<string, unknown> {
  return (result as { structuredContent: Record<string, unknown> })
    .structuredContent;
}
async function validate(client: Client, code: string) {
  const out = structured(await call(client, "validate_code", { code }));
  return out as { valid: boolean; issues: Issue[] };
}

// Nearest light palette token to #1976d2, by RGB distance over hex values.
function hexToRgb(value: string): [number, number, number] | null {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(value);
  if (m === null) return null;
  const hex = m[1] ?? "";
  const full =
    hex.length === 3
      ? hex
          .split("")
          .map((c) => c + c)
          .join("")
      : hex;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [
    number,
    number,
    number,
  ];
}
function nearestPalettePath(target: string): string {
  const t = hexToRgb(target);
  if (t === null) throw new Error("bad target");
  let best: { path: string; d: number } | null = null;
  for (const token of data.tokens.modes.light.palette) {
    const rgb = typeof token.value === "string" ? hexToRgb(token.value) : null;
    if (rgb === null) continue;
    const d = rgb.reduce((sum, v, i) => sum + (v - (t[i] ?? 0)) ** 2, 0);
    if (best === null || d < best.d) best = { path: token.path, d };
  }
  if (best === null) throw new Error("no palette tokens");
  return best.path.replace(/^palette\./, "");
}

const D05 = [
  "import { TextField } from '@mui/material';",
  "",
  "export default function Screen() {",
  '  return <TextField placeholder="Email" />;',
  "}",
  "",
].join("\n");
const D06 = [
  "import { Typography } from '@mui/material';",
  "",
  "export default function Screen() {",
  "  return <Typography sx={{ color: '#1976d2' }}>Balance</Typography>;",
  "}",
  "",
].join("\n");
const D07 = `<Button variant="big">Buy</Button>\n`;
const D10 = [
  "import { IconButton } from '@mui/material';",
  "import DeleteIcon from '@mui/icons-material/Delete';",
  "",
  "export default function Screen() {",
  "  return (",
  "    <IconButton>",
  "      <DeleteIcon />",
  "    </IconButton>",
  "  );",
  "}",
  "",
].join("\n");
const D11 = `import { Buton } from '@mui/material';\n`;
const D12 = [
  "import { Box } from '@mui/material';",
  "",
  "export default function Screen() {",
  "  return <Box style={{ padding: '16px' }}>Total</Box>;",
  "}",
  "",
].join("\n");

describe("deterministic evals", () => {
  it("AC-EVAL-1 D-01 sign in screen recommends login", async () => {
    const out = structured(
      await call(await connect(), "recommend_pattern", {
        need: "sign in screen",
      }),
    );
    expect((out.patterns as { id: string }[])[0]?.id).toBe("login");
  });

  it("AC-EVAL-1 D-02 place a stock trade recommends trade-entry", async () => {
    const out = structured(
      await call(await connect(), "recommend_pattern", {
        need: "place a stock trade",
      }),
    );
    expect((out.patterns as { id: string }[])[0]?.id).toBe("trade-entry");
  });

  it("AC-EVAL-1 D-03 list of recent transactions recommends transaction-history", async () => {
    const out = structured(
      await call(await connect(), "recommend_pattern", {
        need: "list of recent transactions",
      }),
    );
    expect((out.patterns as { id: string }[])[0]?.id).toBe(
      "transaction-history",
    );
  });

  it("AC-EVAL-1 D-04 account balances overview recommends account-overview", async () => {
    const out = structured(
      await call(await connect(), "recommend_pattern", {
        need: "account balances overview",
      }),
    );
    expect((out.patterns as { id: string }[])[0]?.id).toBe("account-overview");
  });

  it("AC-EVAL-1 D-05 missing label on TextField gives exactly one a11y-missing-label error", async () => {
    const out = await validate(await connect(), D05);
    expect(out.valid).toBe(false);
    expect(out.issues).toEqual([
      expect.objectContaining({
        rule: "a11y-missing-label",
        severity: "error",
        line: 4,
        column: 10,
      }),
    ]);
  });

  it("AC-EVAL-1 D-06 hardcoded color warning names the nearest light palette token", async () => {
    const out = await validate(await connect(), D06);
    expect(out.valid).toBe(true);
    expect(out.issues).toHaveLength(1);
    expect(out.issues[0]).toMatchObject({
      rule: "hardcoded-color",
      severity: "warning",
      line: 4,
      column: 35,
    });
    const expected = nearestPalettePath("#1976d2");
    expect(expected).toBe("primary.main");
    expect(out.issues[0]?.fix).toContain(expected);
  });

  it("AC-EVAL-1 D-07 invalid Button variant gives exactly one invalid-variant error", async () => {
    const out = await validate(await connect(), D07);
    expect(out.valid).toBe(false);
    expect(out.issues).toEqual([
      expect.objectContaining({
        rule: "invalid-variant",
        severity: "error",
        line: 1,
        column: 17,
      }),
    ]);
  });

  it("AC-EVAL-1 D-08 Buton gives NOT_FOUND with Button as first suggestion", async () => {
    const result = (await call(await connect(), "get_component", {
      name: "Buton",
    })) as {
      isError?: boolean;
      structuredContent?: unknown;
      content: { type: string; text: string }[];
    };
    expect(result.isError).toBe(true);
    const body = JSON.parse(result.content[0]?.text ?? "{}") as {
      error: { code: string; suggestions: string[] };
    };
    expect(body.error.code).toBe("NOT_FOUND");
    expect(body.error.suggestions[0]).toBe("Button");
  });

  it("AC-EVAL-1 D-09 portfolio dashboard with holdings recommends dashboard", async () => {
    const out = structured(
      await call(await connect(), "recommend_pattern", {
        need: "portfolio dashboard with holdings",
      }),
    );
    expect((out.patterns as { id: string }[])[0]?.id).toBe("dashboard");
  });

  it("AC-EVAL-1 D-10 icon button without label gives exactly one a11y-icon-button-label error", async () => {
    const out = await validate(await connect(), D10);
    expect(out.issues).toEqual([
      expect.objectContaining({
        rule: "a11y-icon-button-label",
        severity: "error",
        line: 6,
        column: 5,
      }),
    ]);
  });

  it("AC-EVAL-1 D-11 misspelled import gives exactly one unknown-component error suggesting Button", async () => {
    const out = await validate(await connect(), D11);
    expect(out.issues).toEqual([
      expect.objectContaining({
        rule: "unknown-component",
        severity: "error",
        line: 1,
        column: 10,
      }),
    ]);
    expect(out.issues[0]?.fix).toContain("Button");
  });

  it("AC-EVAL-1 D-12 inline padding gives exactly one hardcoded-spacing warning suggesting spacing 2", async () => {
    const out = await validate(await connect(), D12);
    expect(out.issues).toEqual([
      expect.objectContaining({
        rule: "hardcoded-spacing",
        severity: "warning",
        line: 4,
        column: 33,
      }),
    ]);
    expect(out.issues[0]?.fix).toContain("spacing 2");
  });

  it("AC-EVAL-1 D-13 dark palette primary.main matches createTheme", async () => {
    const out = structured(
      await call(await connect(), "get_tokens", {
        group: "palette",
        mode: "dark",
      }),
    );
    const tokens = out.tokens as { path: string; value: string }[];
    const primary = tokens.find((t) => t.path === "palette.primary.main");
    expect(primary?.value).toBe(
      createTheme({ palette: { mode: "dark" } }).palette.primary.main,
    );
  });

  it("AC-EVAL-1 D-14 feedback category lists Alert, Dialog and Snackbar only in feedback", async () => {
    const out = structured(
      await call(await connect(), "list_components", { category: "feedback" }),
    );
    const components = out.components as { name: string; category: string }[];
    const names = components.map((c) => c.name);
    expect(names).toEqual(
      expect.arrayContaining(["Alert", "Dialog", "Snackbar"]),
    );
    expect(components.every((c) => c.category === "feedback")).toBe(true);
  });

  it("AC-EVAL-1 D-15 every pattern exampleCode has zero issues", async () => {
    const client = await connect();
    expect(data.patterns.length).toBe(5);
    for (const pattern of data.patterns) {
      const out = await validate(client, pattern.exampleCode);
      expect(out.issues, pattern.name).toEqual([]);
    }
  });
});
