// FR-018 evidence only: reverted by the next commit.
export function clampPercent(n: number): number {
  if (n < 0) {
    return 0;
  }
  if (n > 100) {
    return 100;
  }
  return Math.round(n * 10) / 10;
}
