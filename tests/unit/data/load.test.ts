import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync, unlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { loadData, DataLoadError } from "../../../src/data/load.js";

const FIXTURES = resolve("tests/fixtures/data");

let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "ds-data-"));
  cpSync(FIXTURES, dir, { recursive: true });
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

interface ComponentsDoc {
  meta: { muiVersion: string; componentCount: number };
  exports: string[];
  components: { domAttributeSets: string[] }[];
}
interface PatternDoc {
  id: string;
  triggers: string[];
  components: string[];
}
interface TokensDoc {
  meta: { muiVersion: string };
  modes: {
    light: { palette: { path: string }[]; spacing: { path: string }[] };
    dark: { palette: { path: string }[]; spacing: { path: string }[] };
  };
}

function editJson<T>(file: string, edit: (json: T) => void): void {
  const path = join(dir, file);
  const json = JSON.parse(readFileSync(path, "utf8")) as T;
  edit(json);
  writeFileSync(path, `${JSON.stringify(json, null, 2)}\n`);
}

function failureOf(): DataLoadError {
  try {
    loadData(dir);
  } catch (err) {
    if (err instanceof DataLoadError) return err;
    throw err;
  }
  throw new Error("expected loadData to throw");
}

describe("loadData", () => {
  it("AC-DATA-2 fixtures load without errors", () => {
    const data = loadData(FIXTURES);
    expect(data.components.components.map((c) => c.name)).toEqual([
      "Box",
      "Button",
      "Card",
      "Checkbox",
      "FormControlLabel",
      "IconButton",
      "InputLabel",
      "MenuItem",
      "Select",
      "Stack",
      "TextField",
      "Tooltip",
      "Typography",
    ]);
    expect(data.tokens.meta.muiVersion).toBe("9.6.0");
    expect(data.patterns).toHaveLength(3);
  });

  it("AC-DATA-2 I-1 fails naming the file and the component", () => {
    editJson<ComponentsDoc>("components.json", (json) => {
      json.exports = json.exports.filter((name) => name !== "Box");
    });
    const err = failureOf();
    expect(err.problems).toEqual([
      { file: "components.json", path: "components.0.name", message: 'I-1 component "Box" is not in exports' },
    ]);
  });

  it("AC-DATA-2 I-2 fails naming the file and the component", () => {
    editJson<ComponentsDoc>("components.json", (json) => {
      json.components[2]!.domAttributeSets = [
        "AriaAttributes",
        "Attributes",
        "DOMAttributes",
        "HTMLAttributes",
        "RefAttributes",
        "Zzz",
      ];
    });
    const err = failureOf();
    expect(err.problems).toEqual([
      {
        file: "components.json",
        path: "components.2.domAttributeSets.5",
        message: 'I-2 component "Card" uses DOM attribute set "Zzz" that is not defined',
      },
    ]);
  });

  it("AC-DATA-2 I-3 fails naming the file and the component", () => {
    editJson<PatternDoc>("patterns/fixture-sign-in.json", (json) => {
      json.components.push("Tabs");
    });
    const err = failureOf();
    expect(err.problems).toEqual([
      {
        file: "patterns/fixture-sign-in.json",
        path: "components.6",
        message: 'I-3 pattern "fixture-sign-in" uses component "Tabs" that is not in components.json',
      },
    ]);
  });

  it("AC-DATA-2 I-4 fails naming the file and the id", () => {
    editJson<PatternDoc>("patterns/fixture-sign-in.json", (json) => {
      json.id = "fixture-sign-up";
    });
    const err = failureOf();
    expect(err.problems).toEqual([
      {
        file: "patterns/fixture-sign-in.json",
        path: "id",
        message: 'I-4 pattern id "fixture-sign-up" does not match file name "fixture-sign-in"',
      },
    ]);
  });

  it("AC-DATA-2 I-5 fails naming the file and the trigger", () => {
    editJson<PatternDoc>("patterns/fixture-data-table.json", (json) => {
      json.triggers.push("sign in");
    });
    const err = failureOf();
    expect(err.problems).toEqual([
      {
        file: "patterns/fixture-sign-in.json",
        path: "triggers",
        message: 'I-5 trigger "sign in" is also in pattern "fixture-data-table"',
      },
    ]);
  });

  it("AC-DATA-2 I-6 fails naming the file and the group", () => {
    editJson<TokensDoc>("tokens.json", (json) => {
      json.modes.dark.spacing = json.modes.dark.spacing.filter((t) => t.path !== "spacing(4)");
    });
    const err = failureOf();
    expect(err.problems).toEqual([
      {
        file: "tokens.json",
        path: "modes.dark.spacing",
        message: 'I-6 "spacing(4)" is in light but not in dark',
      },
    ]);
  });

  it("AC-DATA-2 I-6 fails naming the file and the group in the light direction", () => {
    editJson<TokensDoc>("tokens.json", (json) => {
      json.modes.light.spacing = json.modes.light.spacing.filter((t) => t.path !== "spacing(4)");
    });
    const err = failureOf();
    expect(err.problems).toEqual([
      {
        file: "tokens.json",
        path: "modes.light.spacing",
        message: 'I-6 "spacing(4)" is in dark but not in light',
      },
    ]);
  });

  it("FR-068-1 a palette path in only one mode loads", () => {
    editJson<TokensDoc>("tokens.json", (json) => {
      json.modes.light.palette = json.modes.light.palette.filter(
        (t) => t.path !== "palette.grey.400",
      );
    });
    expect(loadData(dir).tokens.modes.light.palette.map((t) => t.path)).not.toContain(
      "palette.grey.400",
    );
    rmSync(dir, { recursive: true, force: true });
    dir = mkdtempSync(join(tmpdir(), "ds-data-"));
    cpSync(FIXTURES, dir, { recursive: true });
    editJson<TokensDoc>("tokens.json", (json) => {
      json.modes.dark.palette = json.modes.dark.palette.filter(
        (t) => t.path !== "palette.grey.400",
      );
    });
    expect(loadData(dir).tokens.modes.dark.palette.map((t) => t.path)).not.toContain(
      "palette.grey.400",
    );
  });

  it("AC-DATA-2 I-7 fails naming the file and the version", () => {
    editJson<TokensDoc>("tokens.json", (json) => {
      json.meta.muiVersion = "9.5.0";
    });
    const err = failureOf();
    expect(err.problems).toEqual([
      {
        file: "tokens.json",
        path: "meta.muiVersion",
        message: 'I-7 muiVersion "9.5.0" differs from components.json "9.6.0"',
      },
    ]);
  });

  it("AC-DATA-2 I-8 fails naming the file and the count", () => {
    editJson<ComponentsDoc>("components.json", (json) => {
      json.meta.componentCount = 12;
    });
    const err = failureOf();
    expect(err.problems).toEqual([
      {
        file: "components.json",
        path: "meta.componentCount",
        message: "I-8 componentCount is 12 but components.json has 13 components",
      },
    ]);
  });

  it("FR-014-1 missing, invalid and schema-violating files", () => {
    unlinkSync(join(dir, "components.json"));
    expect((failureOf()).problems).toEqual([
      { file: "components.json", path: "", message: "file is missing" },
    ]);

    cpSync(join(FIXTURES, "components.json"), join(dir, "components.json"));
    writeFileSync(join(dir, "tokens.json"), "{ not json");
    const invalid = failureOf();
    expect(invalid.problems).toHaveLength(1);
    expect(invalid.problems[0]).toMatchObject({ file: "tokens.json", path: "" });
    expect(invalid.problems[0]?.message).toContain("invalid JSON");

    cpSync(join(FIXTURES, "tokens.json"), join(dir, "tokens.json"));
    editJson<ComponentsDoc>("components.json", (json) => {
      json.meta.muiVersion = "not-a-version";
    });
    const schema = failureOf();
    expect(schema.problems).toHaveLength(1);
    expect(schema.problems[0]).toMatchObject({ file: "components.json", path: "meta.muiVersion" });

    rmSync(join(dir, "patterns"), { recursive: true, force: true });
    cpSync(join(FIXTURES, "components.json"), join(dir, "components.json"));
    editJson<ComponentsDoc>("components.json", (json) => {
      json.meta.componentCount = 13;
    });
    const noPatterns = loadData(dir);
    expect(noPatterns.patterns).toEqual([]);
  });

  it("FR-014-1 missing tokens.json names the file", () => {
    unlinkSync(join(dir, "tokens.json"));
    expect((failureOf()).problems).toEqual([
      { file: "tokens.json", path: "", message: "file is missing" },
    ]);
  });

  it("FR-014-2 pattern order and frozen data", () => {
    const data = loadData(FIXTURES);
    expect(data.patterns.map((p) => p.id)).toEqual([
      "fixture-data-table",
      "fixture-order-form",
      "fixture-sign-in",
    ]);
    expect(Object.isFrozen(data)).toBe(true);
    expect(Object.isFrozen(data.patterns)).toBe(true);
    expect(Object.isFrozen(data.patterns[0])).toBe(true);
    expect(Object.isFrozen(data.patterns[0]?.triggers)).toBe(true);
    expect(Object.isFrozen(data.components)).toBe(true);
    expect(Object.isFrozen(data.components.components)).toBe(true);
    expect(Object.isFrozen(data.components.components[0])).toBe(true);
    expect(Object.isFrozen(data.components.components[0]?.props)).toBe(true);
    expect(Object.isFrozen(data.tokens.modes.light.palette)).toBe(true);
    expect(Object.isFrozen(data.indexes)).toBe(true);
    expect(() => {
      (data.patterns as unknown[]).push({});
    }).toThrow(TypeError);
  });
});
