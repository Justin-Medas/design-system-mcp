#!/usr/bin/env node
// Builder routing report (specs/11 §11.3, §11.4). Pure parsing and verdicts plus a small CLI.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const COLUMNS = [
  "ID",
  "PR",
  "Builder",
  "Score",
  "Rounds",
  "Needs human",
  "Source",
];
// Averages are compared in tenths so that 2.4 needs no floating point.
const GROUPS = {
  sonnet: { label: "Score 5 to 10 (Sonnet)", minimum: 4, limitTenths: 20 },
  haiku: { label: "Score 1 to 4 (Haiku)", minimum: 8, limitTenths: 24 },
};

// At most one task in this many may have needed Justin (specs/11 §11.4, OQ-22).
const NEEDS_HUMAN_ONE_IN = 3;

function fail(lineNumber, message) {
  throw new Error(`PROGRESS.md line ${lineNumber}: ${message}`);
}

function parseRow(line, lineNumber) {
  const cells = line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
  if (cells.length !== COLUMNS.length || cells.some((c) => c === "")) {
    fail(lineNumber, `malformed ledger row, expected ${COLUMNS.length} cells`);
  }
  const [id, pr, builder, score, rounds, needsHuman, source] = cells;
  if (!["haiku", "sonnet"].includes(builder)) {
    fail(lineNumber, `unknown Builder "${builder}"`);
  }
  if (!/^(10|[1-9])$/.test(score)) {
    fail(lineNumber, `malformed Score "${score}"`);
  }
  if (!/^(\d+|n\/a)$/.test(rounds)) {
    fail(lineNumber, `malformed Rounds "${rounds}"`);
  }
  if (!["yes", "no"].includes(needsHuman)) {
    fail(lineNumber, `malformed Needs human "${needsHuman}"`);
  }
  if (!["routed", "backfill"].includes(source)) {
    fail(lineNumber, `unknown Source "${source}"`);
  }
  return {
    id,
    pr,
    builder,
    score: Number(score),
    rounds: rounds === "n/a" ? null : Number(rounds),
    needsHuman: needsHuman === "yes",
    source,
  };
}

export function parseLedger(text) {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((line) => line.trim() === "## Routing Ledger");
  if (start < 0) {
    fail(1, 'missing "Routing Ledger" section');
  }
  const rows = [];
  let header = false;
  for (let i = start + 1; i < lines.length; i += 1) {
    const line = lines[i] ?? "";
    if (line.startsWith("## ")) {
      break;
    }
    if (!line.trim().startsWith("|")) {
      continue;
    }
    if (!header) {
      header = true;
      continue;
    }
    if (/^\|[\s|:-]+\|?$/.test(line.trim())) {
      continue;
    }
    rows.push(parseRow(line, i + 1));
  }
  if (!header) {
    fail(start + 1, "Routing Ledger has no table");
  }
  return rows;
}

function summarize(rows) {
  const counted = rows.filter((row) => row.rounds !== null);
  const total = counted.reduce((sum, row) => sum + row.rounds, 0);
  return {
    tasks: counted.length,
    totalRounds: total,
    avgRounds: counted.length === 0 ? null : total / counted.length,
    needsHuman: rows.filter((row) => row.needsHuman).length,
  };
}

function verdict(group, summary) {
  if (summary.tasks < group.minimum) {
    return "insufficient-data";
  }
  return summary.totalRounds * 10 <= group.limitTenths * summary.tasks &&
    summary.needsHuman * NEEDS_HUMAN_ONE_IN <= summary.tasks
    ? "keep"
    : "adjust";
}

export function buildReport(ledgerText) {
  const rows = parseLedger(ledgerText);
  const routed = rows.filter((row) => row.source === "routed");
  const backfill = rows.filter((row) => row.source === "backfill");
  const report = { groups: {}, backfill: {} };
  for (const [name, group] of Object.entries(GROUPS)) {
    const inRange = (row) =>
      name === "sonnet" ? row.score >= 5 : row.score <= 4;
    const builder = name === "sonnet" ? "sonnet" : "haiku";
    const inGroup = (row) => inRange(row) && row.builder === builder;
    const summary = summarize(routed.filter(inGroup));
    report.groups[name] = {
      tasks: summary.tasks,
      avgRounds: summary.avgRounds,
      needsHuman: summary.needsHuman,
      verdict: verdict(group, summary),
    };
    const base = summarize(
      backfill.filter((row) => inRange(row) && row.builder === "haiku"),
    );
    report.backfill[name] = {
      tasks: base.tasks,
      avgRounds: base.avgRounds,
      needsHuman: base.needsHuman,
    };
  }
  return report;
}

function avg(value) {
  return value === null ? "n/a" : value.toFixed(2);
}

export function formatReport(report) {
  const lines = [
    "| Group | Tasks | Avg rounds | Needs human | Verdict | Baseline tasks | Baseline avg rounds |",
    "|---|---|---|---|---|---|---|",
  ];
  for (const [name, group] of Object.entries(GROUPS)) {
    const g = report.groups[name];
    const b = report.backfill[name];
    lines.push(
      `| ${group.label} | ${g.tasks} | ${avg(g.avgRounds)} | ${g.needsHuman} | ${g.verdict} | ${b.tasks} | ${avg(b.avgRounds)} |`,
    );
  }
  return `${lines.join("\n")}\n`;
}

export function runCli(argv, read = (path) => readFileSync(path, "utf8")) {
  try {
    return {
      code: 0,
      stdout: formatReport(buildReport(read(argv[0] ?? "PROGRESS.md"))),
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
