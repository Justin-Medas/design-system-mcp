/** specs/07 §3 key: lowercase, keep only [a-z0-9]. */
function keyOf(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

/** Reads one cell of a DP row; every index used below is in range. */
function at(row: readonly number[], j: number): number {
  return row[j] ?? 0;
}

/** Optimal string alignment distance: Levenshtein plus adjacent transposition, each costing 1. */
function osaDistance(a: string, b: string): number {
  let twoBack: number[] = [];
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(at(prev, j) + 1, at(cur, j - 1) + 1, at(prev, j - 1) + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        best = Math.min(best, at(twoBack, j - 2) + 1);
      }
      cur.push(best);
    }
    twoBack = prev;
    prev = cur;
  }
  return at(prev, b.length);
}

function compareCodePoints(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

/** specs/07 §3: candidates close to input, best first, in original spelling. */
export function didYouMean(input: string, candidates: readonly string[], max = 3): string[] {
  const inputKey = keyOf(input);
  const threshold = Math.max(2, Math.floor(inputKey.length / 3));
  const seen = new Set<string>();
  const scored: { name: string; key: string; distance: number; prefix: boolean }[] = [];
  for (const name of candidates) {
    if (seen.has(name)) continue;
    seen.add(name);
    const key = keyOf(name);
    const distance = osaDistance(inputKey, key);
    const prefix = key.startsWith(inputKey);
    const keepByPrefix = inputKey.length >= 3 && prefix;
    const keepByContains = inputKey.length >= 4 && key.includes(inputKey);
    if (distance <= threshold || keepByPrefix || keepByContains) {
      scored.push({ name, key, distance, prefix });
    }
  }
  scored.sort(
    (x, y) =>
      x.distance - y.distance ||
      Number(y.prefix) - Number(x.prefix) ||
      compareCodePoints(x.key, y.key),
  );
  return scored.slice(0, max).map((c) => c.name);
}
