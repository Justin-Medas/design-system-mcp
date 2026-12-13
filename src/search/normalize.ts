const STOPWORDS = new Set(
  (
    "a an and or the of for to in on at by with from into my our your their its i we me us you it is are be this that these those some any all using use build create make need needs want show shows display screen page view ui"
  ).split(" "),
);

/** specs/07 §2: NFKD, drop combining marks, lowercase, collapse non [a-z0-9] runs, trim. */
export function normalize(s: string): string {
  return s
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** specs/07 §2 stem rules, first match wins. */
export function stem(w: string): string {
  if (w.length > 4 && w.endsWith("ies")) {
    return `${w.slice(0, -3)}y`;
  }
  if (w.length > 3 && w.endsWith("s") && !/(ss|us|is)$/.test(w)) {
    return w.slice(0, -1);
  }
  return w;
}

/** specs/07 §2: words of normalize(s), stopwords dropped before stemming, unique in first-appearance order. */
export function tokenize(s: string): string[] {
  const words = normalize(s)
    .split(" ")
    .filter((w) => w.length > 1 && !STOPWORDS.has(w))
    .map(stem);
  return [...new Set(words)];
}
