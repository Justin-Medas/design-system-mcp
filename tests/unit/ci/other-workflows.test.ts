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

    // Nightly: daily 06:17 UTC cron and manual dispatch.
    expect(nightly).toContain('- cron: "17 6 * * *"');
    expect(nightly).toContain("workflow_dispatch:");
    expect(nightly).toContain("npm run eval:llm -- --compare specs/baselines/llm-eval-baseline.json");
    expect(nightly).toMatch(/- name: npm audit[^\n]*\n\s+if: [^\n]*\n\s+run: npm audit\n\s+continue-on-error: true/);

    // Update baselines: label-triggered only, exact permissions, pinned image, commit subject, label removal.
    expect(baselines).toContain("on:\n  pull_request:\n    types: [labeled]");
    expect(baselines).toContain("if: github.event.label.name == 'update-baselines'");
    expect(baselines).toContain("image: mcr.microsoft.com/playwright:v1.66.1-noble");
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

  it("FR-019-1 update-baselines runs bash in the container and gh only outside it", () => {
    const [, jobs = ""] = baselines.split("\njobs:\n");
    const [container = "", report = ""] = jobs.split("\n  report:\n");
    // Steps in a container default to sh, which has no arrays, <<< or ${NAMES//,/ }.
    expect(container).toContain("    defaults:\n      run:\n        shell: bash\n");
    expect(container).toContain("    permissions:\n      contents: write\n    container:\n");
    // The Playwright image has no gh, so nothing in its job may call it.
    expect(container).not.toMatch(/\bgh (pr|api|run|issue)\b/);
    expect(report).not.toContain("container:");
    expect(report).toContain("    permissions:\n      pull-requests: write\n    env:\n");
    expect(report).toContain("    needs: update-baselines\n    if: always() && github.event.label.name == 'update-baselines'\n");
    expect(report).toContain("if: needs.update-baselines.outputs.pushed == 'true'");
    expect(report).toContain('gh pr comment "$PR_NUMBER"');
    expect(report).toContain('        if: always()\n        run: gh pr edit "$PR_NUMBER" --remove-label update-baselines');
  });

  it("FR-019-1 update-baselines runs the visual spec in example-app with an anchored grep on declared names", () => {
    expect(baselines).toContain("working-directory: example-app");
    expect(baselines).toContain("npx playwright test tests/visual.spec.ts --update-snapshots --grep \"$pattern\"");
    expect(baselines).toContain('pattern="AC-APP-3 ($(printf \'%s\' "$NAMES" | tr \',\' \'|\')) matches"');
    expect(baselines).not.toContain("npx playwright test --update-snapshots");
  });

  it("FR-019-1 update-baselines validates names against the six specs/10 section 5 screenshots", () => {
    expect(baselines).toContain("for allowed in login accounts trade transactions dashboard dashboard-dark; do");
    expect(baselines).toContain("which is not one of the screenshots in specs/10 §5");
    expect(baselines).toContain("exit 1");
  });

  it("FR-019-1 update-baselines stages only the declared screenshot files", () => {
    expect(baselines).toContain('path="example-app/tests/__screenshots__/$name.png"');
    expect(baselines).toContain('git add -- "$path"');
    expect(baselines).not.toContain("git add -A");
  });

  it("FR-019-1 update-baselines uploads before and after images in one artifact", () => {
    // Workspace-relative folder: the job runs in a container, so runner.temp is a host path.
    expect(baselines).toContain('mkdir -p "baseline-images/before" "baseline-images/after"');
    expect(baselines).toContain('cp "$src" "baseline-images/before/$name.png"');
    expect(baselines).toContain('cp "$src" "baseline-images/after/$name.png"');
    expect(baselines).toContain("path: baseline-images\n          if-no-files-found: error");
    expect(baselines).not.toContain("runner.temp");
  });

  it("FR-019-1 update-baselines pushes to the head ref through env, not an inline expression", () => {
    expect(baselines).toContain("HEAD_REF: ${{ github.event.pull_request.head.ref }}");
    expect(baselines).toContain('git push origin "HEAD:$HEAD_REF"');
    expect(baselines).not.toContain("HEAD:${{");
    // Outside env entries and the job's own ref, group and if keys, no github.event value is interpolated.
    const allowed = /^\s*([A-Z_]+: \$\{\{ github\.event|ref: \$\{\{ github\.event|group: baselines-|if: (always\(\) && )?github\.event\.label|if: \$\{\{ github\.event)/;
    for (const line of baselines.split("\n").filter((l) => l.includes("github.event"))) {
      expect(line).toMatch(allowed);
    }
  });

  it("FR-069-2 nightly mutate:all step uses the report config with STRYKER=1", () => {
    const steps = nightly.split("\n      - ").slice(1);
    const step = steps.find((s) => s.startsWith("name: mutate:all (report only)\n"));
    expect(step?.trimEnd().split("\n")).toEqual([
      "name: mutate:all (report only)",
      "        if: ${{ !cancelled() }}",
      "        env:",
      '          STRYKER: "1"',
      "        run: npm run mutate:all -- stryker.report.config.mjs",
    ]);
    expect(nightly).not.toContain("--thresholds");
  });

  it("FR-019-1 nightly still runs mutate:all and npm audit after a failed eval:llm step", () => {
    const steps = nightly.split("\n      - name: ").slice(1);
    for (const name of ["mutate:all (report only)", "npm audit (full, warning only)"]) {
      const step = steps.find((s) => s.startsWith(name));
      expect(step).toBeDefined();
      expect(step).toContain("if: ${{ !cancelled() }}");
    }
    const evalStep = steps.find((s) => s.startsWith("eval:llm"));
    expect(evalStep).toBeDefined();
    expect(evalStep).not.toContain("continue-on-error");
  });
});
