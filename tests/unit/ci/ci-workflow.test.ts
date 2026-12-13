import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const readRepo = (rel: string): string => readFileSync(root + rel, "utf8");

const ci = readRepo(".github/workflows/ci.yml");
const workflowTexts = readdirSync(root + ".github/workflows")
  .filter((f) => f.endsWith(".yml"))
  .map((f) => readRepo(".github/workflows/" + f));

const JOB_NAMES = ["quality", "node-24", "mutation", "visual", "baseline-guard", "security", "evals-llm"];
const PR_ONLY_JOBS = ["mutation", "baseline-guard", "evals-llm"];

// Returns the text of one job: from its header line to the next job header or the end of jobs:.
function jobBlock(name: string): string {
  const lines = ci.slice(ci.indexOf("\njobs:\n")).split("\n");
  const start = lines.indexOf(`  ${name}:`);
  if (start < 0) return "";
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    const line = lines[i] ?? "";
    if (/^  [a-z0-9-]+:$/.test(line) || /^\S/.test(line)) {
      end = i;
      break;
    }
  }
  return lines.slice(start, end).join("\n");
}

describe("FR-018 ci workflow", () => {
  it("FR-018-1 jobs, triggers, permissions and SHA-pinned actions", () => {
    // Jobs of specs/11 §3, in order, and nothing else.
    const jobsSection = ci.slice(ci.indexOf("\njobs:\n"));
    const jobNames = jobsSection
      .split("\n")
      .filter((l) => /^  [a-z0-9-]+:$/.test(l))
      .map((l) => l.trim().slice(0, -1));
    expect(jobNames).toEqual(JOB_NAMES);

    // Triggers: pull_request and push, both to integration and main.
    expect(ci).toContain(
      "on:\n  pull_request:\n    branches: [integration, main]\n  push:\n    branches: [integration, main]\n",
    );

    // Top-level permissions and concurrency.
    expect(ci).toContain("\npermissions:\n  contents: read\n");
    expect(ci).toContain("concurrency:\n  group: ci-${{ github.ref }}\n  cancel-in-progress: true\n");

    // No workflow filters on paths; path filtering happens inside evals-llm.
    for (const text of workflowTexts) {
      expect(/^\s*paths(-ignore)?:/m.test(text)).toBe(false);
    }

    // PR-only jobs are gated on the event; the others run on PR and push.
    for (const job of PR_ONLY_JOBS) {
      expect(jobBlock(job)).toContain("if: github.event_name == 'pull_request'");
    }
    for (const job of JOB_NAMES.filter((j) => !PR_ONLY_JOBS.includes(j))) {
      expect(jobBlock(job)).not.toContain("github.event_name == 'pull_request'");
    }

    // Bootstrapping inputs of specs/11 §3.
    expect(jobBlock("quality")).toContain("data/components.json");
    expect(jobBlock("visual")).toContain("example-app/package.json");
    expect(jobBlock("evals-llm")).toContain("specs/baselines/llm-eval-baseline.json");

    // Every uses: line in every workflow is a local action or a third-party action pinned to a 40-char SHA.
    const uses = workflowTexts
      .flatMap((text) => text.split("\n"))
      .map((line) => /^\s*(?:- )?uses:\s*(\S+)/.exec(line))
      .filter((m): m is RegExpExecArray => m !== null)
      .map((m) => m[1]);
    expect(uses.length).toBeGreaterThan(0);
    for (const ref of uses) {
      expect(ref).toMatch(/^[\w.-]+\/[\w.-]+@[0-9a-f]{40}$/);
    }
  });

  it("FR-018-1 audit:prod script uses the exact command of specs/11 §1", () => {
    const pkg = JSON.parse(readRepo("package.json")) as { scripts: Record<string, string> };
    expect(pkg.scripts["audit:prod"]).toBe("npm audit --omit=dev --audit-level=high");
  });
});
