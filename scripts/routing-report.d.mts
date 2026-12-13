export type Verdict = "keep" | "adjust" | "insufficient-data";
export interface GroupReport {
  tasks: number;
  avgRounds: number | null;
  needsHuman: number;
  verdict: Verdict;
}
export interface BaselineReport {
  tasks: number;
  avgRounds: number | null;
  needsHuman: number;
}
export interface RoutingReport {
  groups: { sonnet: GroupReport; haiku: GroupReport };
  backfill: { sonnet: BaselineReport; haiku: BaselineReport };
}
export function buildReport(ledgerText: string): RoutingReport;
export function formatReport(report: RoutingReport): string;
export function runCli(
  argv: string[],
  read?: (path: string) => string,
): { code: number; stdout: string; stderr: string };
