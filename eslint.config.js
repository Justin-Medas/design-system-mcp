import tseslint from "typescript-eslint";

const outside = ["tests", "scripts", "evals", "example-app"].flatMap((d) => [
  `**/${d}/**`,
]);
const banned = () => [
  { group: outside, message: "src/ must not import from tests, scripts, evals or example-app." },
  { group: ["@mui/*", "typescript", "@anthropic-ai/sdk"], message: "Not allowed in src/." },
];

export default tseslint.config(
  { ignores: ["dist/**", "reports/**", "coverage/**", ".cache/**", "node_modules/**", "example-app/public/mockServiceWorker.js", "example-app/dist/**", "tests/fixtures/code/**"] },
  {
    files: ["{src,tests,scripts,evals}/**/*.{ts,tsx}", "example-app/src/**/*.{ts,tsx}", "vitest.config.ts"],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    rules: { eqeqeq: "error", "@typescript-eslint/no-floating-promises": "error" },
  },
  {
    files: ["src/**/*.ts"],
    rules: { "no-console": "error", "no-restricted-imports": ["error", { patterns: banned() }] },
  },
  { files: ["src/logger.ts"], rules: { "no-console": "off" } },
  {
    files: ["src/validate/**/*.ts", "src/search/**/*.ts"],
    rules: {
      "no-restricted-imports": ["error", {
        paths: ["node:fs", "fs", "node:fs/promises", "fs/promises", "node:process", "process"],
        patterns: [
          ...banned(),
          { group: ["@modelcontextprotocol/sdk", "@modelcontextprotocol/sdk/*"], message: "No MCP SDK in pure modules." },
        ],
      }],
    },
  },
  {
    files: ["src/tools/**/*.ts"],
    rules: {
      "no-restricted-imports": ["error", {
        patterns: [
          ...banned(),
          {
            regex: "^\\.\\./(?!(data|search|validate|errors)(/|\\.js$|$)).*",
            message: "src/tools may import only src/data, src/search, src/validate and src/errors.",
          },
        ],
      }],
    },
  },
);
