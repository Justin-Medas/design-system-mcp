#!/usr/bin/env node
// Runs Stryker on the src TypeScript files changed against a base ref (specs/11 §5).
import { execFileSync, spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const DEFAULT_BASE = "origin/integration";
const SKIP_MESSAGE = "No changed source files; mutation testing skipped.";

// Input: lines of `git diff --name-status --diff-filter=AM <base>...HEAD` (specs/11 §5).
export function selectMutationFiles(nameStatus) {
  return nameStatus
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => line.split("\t"))
    .filter(([status, path = ""]) => (status === "A" || status === "M") && /^src\/.*\.ts$/.test(path) && path !== "src/index.ts")
    .map(([, path]) => path);
}

// Returns the process exit code.
export function mutateChanged({ base, gitNameStatus, runStryker, log }) {
  const files = selectMutationFiles(gitNameStatus(base));
  if (files.length === 0) {
    log(SKIP_MESSAGE);
    return 0;
  }
  return runStryker(["run", "--mutate", files.join(",")]);
}

export function gitDiffArgs(base) {
  return ["diff", "--name-status", "--diff-filter=AM", `${base}...HEAD`];
}

function gitNameStatus(base) {
  return execFileSync("git", gitDiffArgs(base), { encoding: "utf8" });
}

function runStryker(args) {
  const result = spawnSync("stryker", args, {
    stdio: "inherit",
    env: { ...process.env, STRYKER: "1" },
  });
  return result.status ?? 1;
}

function baseFromArgv(argv) {
  const i = argv.indexOf("--base");
  return i >= 0 && argv[i + 1] !== undefined ? argv[i + 1] : DEFAULT_BASE;
}

if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = mutateChanged({
    base: baseFromArgv(process.argv.slice(2)),
    gitNameStatus,
    runStryker,
    log: (message) => console.log(message),
  });
}
