export interface Gap {
  id: string;
  message: string;
}
export function checkRecords(input: {
  progress: string;
  taskLog: string;
}): Gap[];
export function runCli(
  argv: string[],
  read?: (path: string) => string,
): { code: number; stdout: string; stderr: string };
