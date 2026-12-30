// Scoring and baseline comparison for the LLM-judged evals (specs/03 §3.6 and §5).
// Pure functions: no I/O, no clock, no randomness.

export const CRITERIA = ["components", "tokens", "accessibility", "patternMatch", "requirements"] as const;
export type Criterion = (typeof CRITERIA)[number];
export type JudgeScores = Record<Criterion, number>;

export interface Setting {
  model: string;
  effort: string;
}

export interface CaseResult {
  hardFailed: boolean;
  score: number;
}

export interface RunSummary {
  models: { builder: Setting; judge: Setting };
  runScore: number;
  hardFails: string[];
  inconclusive: string[];
}

export interface Baseline {
  average: number;
  builder: Setting;
  judge: Setting;
}

export interface CompareResult {
  exitCode: 0 | 1 | 2;
  messages: string[];
}

export const INCONCLUSIVE_MESSAGE = "inconclusive: no usable model answer after a retry";
export const RERECORD_MESSAGE =
  "models or efforts differ from the baseline: re-record the baseline in a spec-change PR";
export const NO_BASELINE_MESSAGE = "no baseline file: only hard fails are checked";
export const MAX_DROP = 0.3;
const TOLERANCE = 1e-9;

function mean(values: readonly number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

// Median; for an even count, the mean of the two middle values.
export function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[middle] as number;
  return ((sorted[middle - 1] as number) + (sorted[middle] as number)) / 2;
}

// Case score: the median of the judge runs per criterion, then the mean of the five medians.
export function caseScore(runs: readonly JudgeScores[]): number {
  return mean(CRITERIA.map((criterion) => median(runs.map((run) => run[criterion]))));
}

// Run score: the mean of the case scores, with hard-failed cases counted as 0.
export function runScore(cases: readonly CaseResult[]): number {
  return mean(cases.map((c) => (c.hardFailed ? 0 : c.score)));
}

// Two decimals, for the printed report only. Stored scores stay unrounded.
export function formatScore(score: number): string {
  return score.toFixed(2);
}

function sameSetting(a: Setting, b: Setting): boolean {
  return a.model === b.model && a.effort === b.effort;
}

// Baseline comparison (specs/03 §5). Exit 2 for an inconclusive case, otherwise exit 1 on any failure.
export function compare(run: RunSummary, baseline: Baseline | undefined): CompareResult {
  if (run.inconclusive.length > 0) return { exitCode: 2, messages: [INCONCLUSIVE_MESSAGE] };
  const messages = run.hardFails.map((id) => `hard fail: ${id}`);
  if (baseline === undefined) {
    messages.push(NO_BASELINE_MESSAGE);
  } else {
    const modelsDiffer =
      !sameSetting(run.models.builder, baseline.builder) || !sameSetting(run.models.judge, baseline.judge);
    if (modelsDiffer) messages.push(RERECORD_MESSAGE);
    const limit = baseline.average - MAX_DROP;
    if (run.runScore < limit - TOLERANCE) {
      messages.push(`run score ${formatScore(run.runScore)} is below the limit ${formatScore(limit)}`);
    }
  }
  const failed = messages.some((m) => m !== NO_BASELINE_MESSAGE);
  return { exitCode: failed ? 1 : 0, messages };
}
