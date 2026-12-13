import { normalize, tokenize } from "./normalize.js";

/** The term sets of one pattern (specs/07 §4.1). Structurally matches PatternTerms in src/data/indexes.ts. */
export interface PatternTermSet {
  readonly triggers: readonly string[];
  readonly T: ReadonlySet<string>;
  readonly K: ReadonlySet<string>;
  readonly X: ReadonlySet<string>;
}

/** One ranked pattern (specs/07 §4.3 to §4.5). */
export interface PatternScore {
  pattern: string;
  score: number;
  matchReason: string;
}

function codePointCompare(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * specs/07 §4.2 to §4.5: scores each pattern against the need, drops score-0 patterns and sorts
 * by score descending, then id in code-point order. Pure.
 */
export function scorePatterns(
  need: string,
  patterns: ReadonlyMap<string, PatternTermSet>,
): PatternScore[] {
  const N = tokenize(need);
  const needNorm = normalize(need);
  const padded = ` ${needNorm} `;
  const results: PatternScore[] = [];

  for (const [id, set] of patterns) {
    const matchedTrigger = set.triggers.find((t) => padded.includes(` ${t} `));
    const phrase = matchedTrigger === undefined ? 0 : 10;
    const inT = N.filter((w) => set.T.has(w)).length;
    const inK = N.filter((w) => set.K.has(w)).length;
    const inX = N.filter((w) => set.X.has(w)).length;
    const score = phrase + 3 * inT + 2 * inK + inX;
    if (score === 0) {
      continue;
    }

    const terms = N.filter((w) => set.T.has(w) || set.K.has(w) || set.X.has(w)).sort(
      codePointCompare,
    );
    const termText = terms.join(", ");
    let matchReason: string;
    if (matchedTrigger === undefined) {
      matchReason = `Matching terms: ${termText}.`;
    } else {
      const termPart = terms.length > 0 ? `; matching terms: ${termText}` : "";
      matchReason = `Matched trigger "${matchedTrigger}"${termPart}.`;
    }
    results.push({ pattern: id, score, matchReason });
  }

  return results.sort((a, b) => b.score - a.score || codePointCompare(a.pattern, b.pattern));
}
