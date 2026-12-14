// specs/06 §8.2 and §8.3: color literals, RGB parsing and the nearest palette token fix.

export type Rgb = [number, number, number];

// A light-mode palette token whose value is an opaque color (specs/04 §5.4 paletteRgb).
export interface PaletteEntry {
  readonly path: string;
  readonly rgb: Rgb;
  readonly value: string | number;
}

const HEX =
  /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b/;
const FUNCTIONAL = /\b(?:rgb|rgba|hsl|hsla)\(\s*[^)]*\)/;
const COLOR_MATCH = new RegExp(`${HEX.source}|${FUNCTIONAL.source}`);

// The first color match in a literal's text (leftmost across both patterns), or undefined.
export function firstColorMatch(text: string): string | undefined {
  return COLOR_MATCH.exec(text)?.[0];
}

// Parses one matched color to RGB and alpha (0 to 1). Undefined when it does not parse.
export function parseColor(
  text: string,
): { rgb: Rgb; alpha: number } | undefined {
  const hex = /^#([0-9a-fA-F]+)$/.exec(text);
  if (hex?.[1] !== undefined) return parseHex(hex[1]);
  const fn = /^(rgba?|hsla?)\(([^)]*)\)$/.exec(text);
  if (fn?.[1] === undefined || fn[2] === undefined) return undefined;
  const parts = fn[2].split(/[\s,/]+/).filter((part) => part !== "");
  if (parts.length !== 3 && parts.length !== 4) return undefined;
  const alpha = parts.length === 4 ? parseAlpha(parts[3] ?? "") : 1;
  if (alpha === undefined) return undefined;
  if (fn[1].startsWith("rgb")) {
    const channels = parts.slice(0, 3).map(parseRgbChannel);
    if (channels.some((c) => c === undefined)) return undefined;
    return { rgb: channels as Rgb, alpha };
  }
  const h = parseNumber(parts[0] ?? "");
  const s = parsePercent(parts[1] ?? "");
  const l = parsePercent(parts[2] ?? "");
  if (h === undefined || s === undefined || l === undefined) return undefined;
  return { rgb: hslToRgb(h, clamp(s, 0, 1), clamp(l, 0, 1)), alpha };
}

function parseHex(digits: string): { rgb: Rgb; alpha: number } | undefined {
  let expanded: string;
  if (digits.length === 3 || digits.length === 4) {
    expanded = [...digits].map((c) => c + c).join("");
  } else if (digits.length === 6 || digits.length === 8) {
    expanded = digits;
  } else {
    return undefined;
  }
  const rgb = [0, 2, 4].map((i) =>
    parseInt(expanded.slice(i, i + 2), 16),
  ) as Rgb;
  const alpha =
    expanded.length === 8 ? parseInt(expanded.slice(6, 8), 16) / 255 : 1;
  return { rgb, alpha };
}

function parseNumber(text: string): number | undefined {
  const value = Number(text);
  return text !== "" && Number.isFinite(value) ? value : undefined;
}

function parsePercent(text: string): number | undefined {
  if (!text.endsWith("%")) return undefined;
  const value = parseNumber(text.slice(0, -1));
  return value === undefined ? undefined : value / 100;
}

function parseRgbChannel(text: string): number | undefined {
  if (text.endsWith("%")) {
    const value = parseNumber(text.slice(0, -1));
    return value === undefined
      ? undefined
      : clamp(Math.round((value * 255) / 100), 0, 255);
  }
  const value = parseNumber(text);
  return value === undefined ? undefined : clamp(Math.round(value), 0, 255);
}

function parseAlpha(text: string): number | undefined {
  const value = text.endsWith("%") ? parsePercent(text) : parseNumber(text);
  return value === undefined ? undefined : clamp(value, 0, 1);
}

function hslToRgb(hue: number, saturation: number, lightness: number): Rgb {
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation;
  const sector = (((hue % 360) + 360) % 360) / 60;
  const x = chroma * (1 - Math.abs((sector % 2) - 1));
  let parts: [number, number, number];
  if (sector < 1) parts = [chroma, x, 0];
  else if (sector < 2) parts = [x, chroma, 0];
  else if (sector < 3) parts = [0, chroma, x];
  else if (sector < 4) parts = [0, x, chroma];
  else if (sector < 5) parts = [x, 0, chroma];
  else parts = [chroma, 0, x];
  const m = lightness - chroma / 2;
  return parts.map((v) => clamp(Math.round((v + m) * 255), 0, 255)) as Rgb;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function squaredDistance(a: Rgb, b: Rgb): number {
  return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
}

// The palette entry with the smallest squared distance; ties keep the earlier entry.
export function nearestPaletteEntry(
  rgb: Rgb,
  palette: readonly PaletteEntry[],
): { entry: PaletteEntry; distance: number } | undefined {
  let best: { entry: PaletteEntry; distance: number } | undefined;
  for (const entry of palette) {
    const distance = squaredDistance(rgb, entry.rgb);
    if (best === undefined || distance < best.distance)
      best = { entry, distance };
  }
  return best;
}

// specs/06 §8.3 fix text for one matched color, or undefined when it does not parse.
export function colorFix(
  match: string,
  palette: readonly PaletteEntry[],
): string | undefined {
  const parsed = parseColor(match);
  if (parsed === undefined) return undefined;
  const nearest = nearestPaletteEntry(parsed.rgb, palette);
  if (nearest === undefined) return undefined;
  const path = nearest.entry.path.replace(/^palette\./, "");
  if (nearest.distance === 0) {
    return `Use the theme token '${path}' (for example sx={{ color: '${path}' }}).`;
  }
  return `Nearest theme token: '${path}' (${nearest.entry.value}).`;
}
