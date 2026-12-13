#!/usr/bin/env node
// Builder routing score (specs/11 §11.1, §11.2). Pure scoring plus a small CLI.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const GATED_PREFIXES = [".github", ".claude", "scripts/", "specs/", "CLAUDE"];

// Returns the lines of the `## <name>` section (up to the next `## ` heading).
function sectionLines(text, name) {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((line) => line.trim() === `## ${name}`);
  if (start < 0) {
    return [];
  }
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => line.startsWith("## "));
  return end < 0 ? rest : rest.slice(0, end);
}

// Scope bullets: unindented `- ` plus backticked text, above the "Out of scope" line.
function scopeBullets(text) {
  const lines = sectionLines(text, "Scope");
  const out = lines.findIndex((line) => /^Out of scope/.test(line));
  const scope = out < 0 ? lines : lines.slice(0, out);
  const bullets = [];
  for (const line of scope) {
    const match = /^- `([^`]*)`/.exec(line);
    if (match !== null) {
      bullets.push(match[1] ?? "");
    }
  }
  return bullets;
}

export function scoreRequirement(text) {
  const bullets = scopeBullets(text);
  const review =
    sectionLines(text, "Review").find((line) => line.trim() !== "") ?? "";
  const gated =
    review.trim() === "human" ||
    bullets.some((b) => GATED_PREFIXES.some((p) => b.startsWith(p)));
  const refs = (
    sectionLines(text, "Spec references")
      .join("\n")
      .match(/specs\/\d{2}/g) ?? []
  ).length;
  const criteria = sectionLines(text, "Acceptance criteria");
  const acCount = criteria.filter((line) =>
    /^- \*\*(AC-|FR-)/.test(line),
  ).length;
  const extendsWord = /extends/i.test(criteria.join("\n"));
  const sizeMatch = /\d+/.exec(sectionLines(text, "Size").join("\n"));
  const size = sizeMatch === null ? 0 : Number(sizeMatch[0]);

  let score = 1;
  score += gated ? 3 : 0;
  score += bullets.length >= 7 ? 2 : bullets.length >= 4 ? 1 : 0;
  score += refs > 3 ? 1 : 0;
  score += extendsWord ? 1 : 0;
  score += size > 200 ? 1 : 0;
  score += acCount >= 6 ? 1 : 0;
  return { score, builder: score >= 5 ? "sonnet" : "haiku" };
}

// Returns { code, stdout, stderr } so the CLI wrapper stays tiny.
export function runCli(argv, read = (path) => readFileSync(path, "utf8")) {
  const path = argv[0];
  if (path === undefined) {
    return {
      code: 1,
      stdout: "",
      stderr: "usage: routing-score <requirement-file>\n",
    };
  }
  try {
    return {
      code: 0,
      stdout: `${JSON.stringify(scoreRequirement(read(path)))}\n`,
      stderr: "",
    };
  } catch (error) {
    return {
      code: 1,
      stdout: "",
      stderr: `${error instanceof Error ? error.message : String(error)}\n`,
    };
  }
}

if (
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const result = runCli(process.argv.slice(2));
  process.stdout.write(result.stdout);
  process.stderr.write(result.stderr);
  process.exitCode = result.code;
}
