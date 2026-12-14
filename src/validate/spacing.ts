// specs/06 §9.3: px numbers in a literal, theme spacing values and the fix text.

const PX = /\b(\d+(?:\.\d+)?)px\b/g;

// Every px number in a literal's text, in order. Empty when it has none.
export function pxNumbers(text: string): number[] {
  return [...text.matchAll(PX)].map((match) => Number(match[1]));
}

// specs/06 §9.2: a literal is reported when it has a px value other than zero.
export function hasNonZeroPx(text: string): boolean {
  return pxNumbers(text).some((px) => px !== 0);
}

// specs/06 §9.3: divide by 8 and round to the nearest 0.5, halves rounded up.
export function themeSpacing(px: number): number {
  return Math.round((px / 8) * 2) / 2;
}

// specs/06 §9.3: the fix text for the px numbers of one literal.
export function spacingFix(pxValues: readonly number[]): string {
  const spacing = pxValues.map(themeSpacing);
  const nearest = pxValues.some((px) => px % 4 !== 0);
  const prefix = nearest ? "Nearest theme spacing: " : "";
  const first = spacing[0];
  if (spacing.length === 1 && first !== undefined) {
    const which = nearest ? "" : `, which is ${pxValues[0]}px`;
    return `${prefix}Use theme spacing ${first} (for example sx={{ p: ${first} }})${which}.`;
  }
  return `${prefix}Use theme.spacing(${spacing.join(", ")}).`;
}
