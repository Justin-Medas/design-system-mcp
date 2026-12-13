export type Builder = "haiku" | "sonnet";
export function scoreRequirement(text: string): { score: number; builder: Builder };
export function runCli(
  argv: string[],
  read?: (path: string) => string,
): { code: number; stdout: string; stderr: string };
