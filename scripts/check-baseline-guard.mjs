#!/usr/bin/env node
// Baseline guard (specs/10 §6): screenshot changes need a chore(baselines) commit
// and a matching Visual-Changes line in the PR body.
import { execFileSync } from "node:child_process";
import { basename, extname } from "node:path";
import { pathToFileURL } from "node:url";

const SCREENSHOT_DIR = "example-app/tests/__screenshots__/";
const BASELINE_SUBJECT = "chore(baselines): ";
const DEFAULT_BASE = "origin/integration";

export function isScreenshot(path) {
  return path.startsWith(SCREENSHOT_DIR);
}

export function screenshotName(path) {
  return basename(path, extname(path));
}

// Returns the screenshot names declared on the Visual-Changes line ([] when absent or "none").
export function parseVisualChanges(body) {
  const match = /^Visual-Changes:[ \t]*(.*)$/m.exec(body ?? "");
  if (match === null) {
    return [];
  }
  const value = (match[1] ?? "").trim();
  if (value === "none") {
    return [];
  }
  return value
    .split(",")
    .map((name) => name.trim())
    .filter((name) => name !== "");
}

// commits: [{ subject, files }] in PR order. Returns violation messages (empty when allowed).
export function checkBaselineGuard({ commits, prBody }) {
  const violations = [];
  const declared = new Set(parseVisualChanges(prBody));
  const changed = new Set();
  for (const { subject, files } of commits) {
    const shots = files.filter(isScreenshot);
    if (shots.length === 0) {
      continue;
    }
    for (const file of shots) {
      changed.add(screenshotName(file));
    }
    if (!subject.startsWith(BASELINE_SUBJECT)) {
      violations.push(`commit "${subject}" changes screenshots but its subject does not start with "${BASELINE_SUBJECT}"`);
      continue;
    }
    const others = files.filter((file) => !isScreenshot(file));
    if (others.length > 0) {
      violations.push(`commit "${subject}" touches screenshots and other files: ${others.join(", ")}`);
    }
  }
  for (const name of [...changed].sort()) {
    if (!declared.has(name)) {
      violations.push(`screenshot "${name}" changed but not named in Visual-Changes`);
    }
  }
  return violations;
}

// Input: output of `git log --name-only --format=%x1e%s <range>`.
export function parseCommits(log) {
  return log
    .split("\x1e")
    .filter((record) => record.trim() !== "")
    .map((record) => {
      const [subject = "", ...files] = record.split("\n").filter((line) => line !== "");
      return { subject, files };
    });
}

function baseFromArgv(argv) {
  const i = argv.indexOf("--base");
  return i >= 0 && argv[i + 1] !== undefined ? argv[i + 1] : DEFAULT_BASE;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const base = baseFromArgv(process.argv.slice(2));
  const log = execFileSync("git", ["log", "--name-only", "--format=%x1e%s", `${base}...HEAD`], { encoding: "utf8" });
  const violations = checkBaselineGuard({ commits: parseCommits(log), prBody: process.env.PR_BODY ?? "" });
  for (const violation of violations) {
    console.log(violation);
  }
  process.exitCode = violations.length > 0 ? 1 : 0;
}
