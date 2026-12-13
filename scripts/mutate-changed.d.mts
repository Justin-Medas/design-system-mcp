export function gitDiffArgs(base: string): string[];
export function selectMutationFiles(nameStatus: string): string[];
export function mutateChanged(deps: {
  base: string;
  gitNameStatus: (base: string) => string;
  runStryker: (args: string[]) => number;
  log: (message: string) => void;
}): number;
