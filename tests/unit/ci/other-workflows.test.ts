import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const readRepo = (rel: string): string => readFileSync(root + rel, "utf8");

const dependabot = readRepo(".github/dependabot.yml");
const nightly = readRepo(".github/workflows/nightly.yml");
const baselines = readRepo(".github/workflows/update-baselines.yml");

describe("other workflows", () => {
  it("FR-019-1 dependabot, nightly and update-baselines settings", () => {
    // Dependabot: npm and github-actions, weekly, minor and patch grouped, @mui/* majors ignored.
    expect(dependabot).toContain("package-ecosystem: npm\n    directory: /\n    schedule:\n      interval: weekly");
    expect(dependabot).toContain("package-ecosystem: github-actions\n    directory: /\n    schedule:\n      interval: weekly");
    expect(dependabot).toContain("minor-and-patch:\n        update-types:\n          - minor\n          - patch");
    expect(dependabot).toContain('dependency-name: "@mui/*"\n        update-types:\n          - version-update:semver-major');

    // Nightly: daily 06:00 UTC cron and manual dispatch.
    expect(nightly).toContain('- cron: "0 6 * * *"');
    expect(nightly).toContain("workflow_dispatch:");
    expect(nightly).toContain("npm run eval:llm -- --compare specs/baselines/llm-eval-baseline.json");
    expect(nightly).toContain("npm run mutate:all -- --thresholds.break 0");
    expect(nightly).toMatch(/- name: npm audit[^\n]*\n\s+run: npm audit\n\s+continue-on-error: true/);

    // Update baselines: label-triggered only, exact permissions, pinned image, commit subject, label removal.
    expect(baselines).toContain("on:\n  pull_request:\n    types: [labeled]");
    expect(baselines).toContain("if: github.event.label.name == 'update-baselines'");
    expect(baselines).toContain("contents: write\n      pull-requests: write");
    expect(baselines).toContain("image: mcr.microsoft.com/playwright:v1.66.0-noble");
    expect(baselines).toContain('commit -m "chore(baselines): update $NAMES"');
    expect(baselines).toContain("gh pr edit \"$PR_NUMBER\" --remove-label update-baselines");

    // Every third-party action is pinned to a 40-character commit SHA.
    for (const text of [nightly, baselines]) {
      const uses = text.split("\n").filter((line) => line.trim().startsWith("- uses:"));
      expect(uses.length).toBeGreaterThan(0);
      for (const line of uses) {
        expect(line).toMatch(/@[0-9a-f]{40} # v\S+$/);
      }
    }
  });
});
