import { resolve } from "node:path";
import type { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { afterEach, describe, expect, it } from "vitest";
import { loadData, type DataSet } from "../../src/data/load.js";
import {
  callToolRaw,
  connectMemory,
  readErrorBody,
  type MemoryConnection,
} from "../helpers/memory-client.js";

const data: DataSet = loadData(resolve("tests/fixtures/data"));
const logger = {
  error: () => undefined,
  warn: () => undefined,
  info: () => undefined,
  debug: () => undefined,
};

const connections: MemoryConnection[] = [];
afterEach(async () => {
  for (const connection of connections.splice(0)) {
    await connection.close();
  }
});

async function connect(): Promise<Client> {
  const connection = await connectMemory({ data, logger });
  connections.push(connection);
  return connection.client;
}

const OUTPUT_FIELDS = [
  "a11yNotes",
  "category",
  "docsUrl",
  "domAttributeSets",
  "examples",
  "import",
  "inheritsFrom",
  "muiVersion",
  "name",
  "props",
  "slots",
  "summary",
  "variants",
];

const BUTTON_PROP_NAMES = [
  "children",
  "color",
  "disabled",
  "endIcon",
  "fullWidth",
  "href",
  "size",
  "startIcon",
  "sx",
  "variant",
];

async function getComponent(client: Client, args: unknown): Promise<Record<string, unknown>> {
  const result = await callToolRaw(client, "get_component", args);
  expect(result.isError).toBeUndefined();
  return result.structuredContent as Record<string, unknown>;
}

async function notFound(client: Client, args: unknown): Promise<Record<string, unknown>> {
  const result = await callToolRaw(client, "get_component", args);
  expect(result.isError).toBe(true);
  expect(result.structuredContent).toBeUndefined();
  return readErrorBody(result);
}

describe("get_component against the fixtures", () => {
  it("AC-GC-1 name forms all resolve to Button", async () => {
    const client = await connect();
    const forms = [
      "Button",
      "button",
      "BUTTON",
      " Button ",
      "@mui/material/Button",
      "<Button />",
      "<Button>",
    ];
    for (const form of forms) {
      const output = await getComponent(client, { name: form });
      expect(output.name).toBe("Button");
    }
  });

  it("AC-GC-2 output fields, variants and import line", async () => {
    const client = await connect();
    const output = await getComponent(client, { name: "Button" });
    expect(Object.keys(output).sort()).toEqual(OUTPUT_FIELDS);
    expect(output.import).toBe("import Button from '@mui/material/Button';");
    expect(output.category).toBe("inputs");
    expect(output.docsUrl).toBe("https://mui.com/material-ui/react-button-group/");
    expect(output.inheritsFrom).toBe("ButtonBase");
    expect(output.muiVersion).toBe("9.6.0");
    expect(output.slots).toEqual([]);
    expect(output.domAttributeSets).toEqual([
      "AriaAttributes",
      "Attributes",
      "ButtonHTMLAttributes",
      "DOMAttributes",
      "HTMLAttributes",
      "RefAttributes",
    ]);
    const props = output.props as { name: string }[];
    expect(props.map((prop) => prop.name)).toEqual(BUTTON_PROP_NAMES);
    expect(output.variants).toEqual({
      color: ["error", "info", "inherit", "primary", "secondary", "success", "warning"],
      size: ["large", "medium", "small"],
      variant: ["contained", "outlined", "text"],
    });
  });

  it("AC-GC-3 did-you-mean suggestions and no-match message", async () => {
    const client = await connect();
    const buton = await notFound(client, { name: "Buton" });
    expect(buton).toEqual({
      code: "NOT_FOUND",
      message: "No component named 'Buton'. Did you mean: Button?",
      field: "name",
      suggestions: ["Button"],
    });
    const txt = await notFound(client, { name: "Txtfield" });
    expect(txt.suggestions).toEqual(["TextField"]);
    expect(txt.message).toBe("No component named 'Txtfield'. Did you mean: TextField?");
    const none = await notFound(client, { name: "zzzzqqq" });
    expect(none).toEqual({
      code: "NOT_FOUND",
      message:
        "No component named 'zzzzqqq'. Use list_components to see available components.",
      field: "name",
      suggestions: [],
    });
  });

  it("AC-GC-4 uncurated export message", async () => {
    const client = await connect();
    const error = await notFound(client, { name: "ButtonBase" });
    expect(error).toEqual({
      code: "NOT_FOUND",
      message:
        "'ButtonBase' is exported by @mui/material but is not documented by this server. Use list_components to see available components.",
      field: "name",
      suggestions: [],
    });
  });

  for (const testCase of [
    {
      name: "missing name",
      args: {},
      error: { code: "INVALID_INPUT", message: "'name' is required.", field: "name", rule: "required" },
    },
    {
      name: "wrong type",
      args: { name: 5 },
      error: { code: "INVALID_INPUT", message: "'name' must be a string.", field: "name", rule: "type" },
    },
    {
      name: "empty name",
      args: { name: "" },
      error: {
        code: "INVALID_INPUT",
        message: "'name' must be at least 1 characters.",
        field: "name",
        rule: "min_length",
      },
    },
    {
      name: "whitespace-only name",
      args: { name: "   " },
      error: {
        code: "INVALID_INPUT",
        message: "'name' must be at least 1 characters.",
        field: "name",
        rule: "min_length",
      },
    },
    {
      name: "101-character name",
      args: { name: "a".repeat(101) },
      error: {
        code: "INVALID_INPUT",
        message: "'name' must be at most 100 characters.",
        field: "name",
        rule: "max_length",
      },
    },
    {
      name: "unknown field",
      args: { name: "Button", colour: "red" },
      error: {
        code: "INVALID_INPUT",
        message: "Unknown field 'colour'. Allowed fields: name.",
        field: "colour",
        rule: "unknown_field",
      },
    },
    {
      name: "non-object arguments",
      args: "Button",
      error: { code: "INVALID_INPUT", message: "'(root)' must be an object.", field: "(root)", rule: "type" },
    },
  ]) {
    it(`AC-SRV-6 get_component ${testCase.name}`, async () => {
      const client = await connect();
      const result = await callToolRaw(client, "get_component", testCase.args);
      expect(result.isError).toBe(true);
      expect(result.structuredContent).toBeUndefined();
      expect(readErrorBody(result)).toEqual(testCase.error);
    });
  }

  it("AC-SRV-8 get_component success and error results", async () => {
    const client = await connect();
    const ok = await callToolRaw(client, "get_component", { name: "Button" });
    expect(ok.isError).toBeUndefined();
    const first = ok.content[0];
    expect(first?.type === "text" ? JSON.parse(first.text) : undefined).toEqual(ok.structuredContent);
    const bad = await callToolRaw(client, "get_component", { name: "Buton" });
    expect(bad.structuredContent).toBeUndefined();
    expect(bad.isError).toBe(true);
  });

  it("AC-SRV-9 get_component repeated calls are byte-identical", async () => {
    const client = await connect();
    const first = await callToolRaw(client, "get_component", { name: "TextField" });
    const second = await callToolRaw(client, "get_component", { name: "TextField" });
    expect(JSON.stringify(second)).toBe(JSON.stringify(first));
  });

  it("FR-031-1 get_component name, title and description", async () => {
    const client = await connect();
    const listed = await client.listTools();
    const tool = listed.tools.find((t) => t.name === "get_component");
    expect(tool?.title).toBe("Get component API");
    expect(tool?.description).toBe(
      "Get the full API of one Material UI component: import line, props with types, defaults and allowed values, slots, accessibility notes and short examples. The name is case-insensitive. Unknown names return close matches.",
    );
    const schema = tool?.inputSchema as {
      properties: Record<string, { description?: string }>;
      required?: string[];
    };
    expect(schema.required).toEqual(["name"]);
    expect(schema.properties.name?.description).toBe(
      "Component name, for example 'Button' or 'TextField'.",
    );
    expect(listed.tools.map((t) => t.name)).toEqual([
      "list_components",
      "get_component",
      "get_tokens",
      "recommend_pattern",
      "validate_code",
    ]);
  });

  it("FR-031-2 exact NOT_FOUND messages", async () => {
    const client = await connect();
    expect((await notFound(client, { name: "<Buton />" })).message).toBe(
      "No component named 'Buton'. Did you mean: Button?",
    );
    expect((await notFound(client, { name: "buttonbase" })).message).toBe(
      "'ButtonBase' is exported by @mui/material but is not documented by this server. Use list_components to see available components.",
    );
    expect((await notFound(client, { name: "Butto" })).message).toBe(
      "No component named 'Butto'. Did you mean: Button, IconButton?",
    );
  });

  it("AC-SRV-6 get_component the next valid call succeeds", async () => {
    const client = await connect();
    const invalid = await callToolRaw(client, "get_component", {});
    expect(invalid.isError).toBe(true);
    const valid = await callToolRaw(client, "get_component", { name: "Button" });
    expect(valid.isError).toBeUndefined();
    expect(valid.structuredContent).toEqual(expect.objectContaining({ name: "Button" }));
  });
});
