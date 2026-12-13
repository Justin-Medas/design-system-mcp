import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const DONE = new Set(["merged", "provisional"]);

function section(text, heading) {
  const lines = text.split("\n");
  const start = lines.findIndex((l) => l.trim() === heading);
  if (start === -1) return [];
  const out = [];
  for (let i = start + 1; i < lines.length; i += 1) {
    if (/^## /.test(lines[i])) break;
    out.push(lines[i]);
  }
  return out;
}

function rows(lines) {
  return lines
    .filter((l) => /^\|\s*FR-\d+\s*\|/.test(l))
    .map((l) =>
      l
        .trim()
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((c) => c.trim()),
    );
}

function reworkNotes(text) {
  const notes = new Set();
  let current = null;
  for (const line of text.split("\n")) {
    const heading = /^### (FR-\d+)\b/.exec(line);
    if (heading) {
      current = heading[1];
    } else if (/^#{1,2} /.test(line)) {
      current = null;
    } else if (current !== null && /^- \S/.test(line)) {
      notes.add(current);
    }
  }
  return notes;
}

export function checkRecords({ progress, taskLog }) {
  const gaps = [];
  const add = (id, message) => gaps.push({ id, message });
  const tasks = rows(section(progress, "## Tasks"));
  const ledger = rows(section(progress, "## Routing Ledger"));
  const log = rows(taskLog.split("\n"));
  const notes = reworkNotes(taskLog);
  const status = new Map(tasks.map((r) => [r[0], r[3]]));
  const ledgerById = new Map(ledger.map((r) => [r[0], r]));
  const logIds = new Set(log.map((r) => r[0]));

  for (const [id, st] of status) {
    if (!DONE.has(st)) continue;
    if (!logIds.has(id)) add(id, "no task-log row");
    if (!ledgerById.has(id)) add(id, "no ledger row");
  }
  for (const id of logIds) {
    if (!DONE.has(status.get(id))) {
      add(id, "task-log row for a task that is not merged or provisional");
    }
  }
  for (const [id, row] of ledgerById) {
    const rounds = Number(row[4]);
    if (Number.isInteger(rounds) && rounds >= 2 && !notes.has(id)) {
      add(id, "2 or more rounds but no rework notes");
    }
  }
  const blank = (id, cells, where) => {
    cells.forEach((cell, i) => {
      if (cell === "") add(id, `blank cell ${i + 1} in ${where}`);
    });
  };
  for (const r of log) blank(r[0], r, "task-log row");
  for (const r of ledger) blank(r[0], r, "ledger row");

  return gaps.sort((a, b) =>
    a.id === b.id
      ? a.message < b.message
        ? -1
        : a.message > b.message
          ? 1
          : 0
      : a.id < b.id
        ? -1
        : 1,
  );
}

export function runCli(argv, read = (path) => readFileSync(path, "utf8")) {
  const arg = (name, fallback) => {
    const i = argv.indexOf(name);
    return i !== -1 && argv[i + 1] !== undefined ? argv[i + 1] : fallback;
  };
  try {
    const gaps = checkRecords({
      progress: read(arg("--progress", "PROGRESS.md")),
      taskLog: read(arg("--task-log", "docs/retro/task-log.md")),
    });
    return {
      code: gaps.length > 0 ? 1 : 0,
      stdout: gaps.map((g) => `${g.id}: ${g.message}\n`).join(""),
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
