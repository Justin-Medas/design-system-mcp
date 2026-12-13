import { ESLint } from "eslint";
import tseslint from "typescript-eslint";
import { describe, expect, it } from "vitest";

async function rules(filePath: string, code: string): Promise<string[]> {
  const eslint = new ESLint({
    cwd: process.cwd(),
    // Files in these tests do not exist on disk, so skip type-aware parsing.
    overrideConfig: [
      tseslint.configs.disableTypeChecked,
      { languageOptions: { parserOptions: { projectService: false } } },
    ],
  });
  const [res] = await eslint.lintText(code, { filePath });
  return (res?.messages ?? []).map((m) => m.ruleId ?? "").filter((r) => r !== "");
}

describe("eslint config", () => {
  it("FR-001-1 no-console is reported in src but not in src/logger.ts", async () => {
    const code = "console.log('x');\nexport {};\n";
    expect(await rules("src/version.ts", code)).toContain("no-console");
    expect(await rules("src/logger.ts", code)).not.toContain("no-console");
  });

  it("FR-001-2 module boundary imports are reported per folder", async () => {
    const cases: [string, string][] = [
      ["src/validate/x.ts", "import 'node:fs';\n"],
      ["src/search/x.ts", "import 'node:fs';\n"],
      ["src/validate/x.ts", "import '@modelcontextprotocol/sdk/server/index.js';\n"],
      ["src/search/x.ts", "import '@modelcontextprotocol/sdk/types.js';\n"],
      ["src/tools/x.ts", "import '../server.js';\n"],
      ["src/tools/x.ts", "import '../config.js';\n"],
      ["src/data/x.ts", "import '../../tests/helpers/a.js';\n"],
      ["src/data/x.ts", "import '../../scripts/a.js';\n"],
      ["src/data/x.ts", "import '../../evals/a.js';\n"],
      ["src/data/x.ts", "import '../../example-app/a.js';\n"],
      ["src/data/x.ts", "import '@mui/material';\n"],
      ["src/data/x.ts", "import 'typescript';\n"],
      ["src/data/x.ts", "import '@anthropic-ai/sdk';\n"],
    ];
    for (const [file, code] of cases) {
      expect(await rules(file, code), `${file}: ${code}`).toContain("no-restricted-imports");
    }
  });

  it("FR-001-2 allowed imports are not reported", async () => {
    const cases: [string, string][] = [
      ["src/tools/x.ts", "import '../data/load.js';\n"],
      ["src/tools/x.ts", "import '../search/normalize.js';\n"],
      ["src/tools/x.ts", "import '../validate/index.js';\n"],
      ["src/tools/x.ts", "import '../errors.js';\n"],
      ["src/data/x.ts", "import 'node:fs';\n"],
      ["src/data/x.ts", "import 'zod';\n"],
    ];
    for (const [file, code] of cases) {
      expect(await rules(file, code), `${file}: ${code}`).not.toContain("no-restricted-imports");
    }
  });
});
