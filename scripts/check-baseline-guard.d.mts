export interface CommitFiles {
  subject: string;
  files: string[];
}
export function isScreenshot(path: string): boolean;
export function screenshotName(path: string): string;
export function parseVisualChanges(body: string | undefined): string[];
export function checkBaselineGuard(input: { commits: CommitFiles[]; prBody: string }): string[];
export function parseCommits(log: string): CommitFiles[];
