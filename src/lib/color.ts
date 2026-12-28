/**
 * Color helpers for tokens. A token holds a complete CSS color: `oklch(0.49 0.085 196)`, `#1a7f4b`
 * or `hsl(208 88% 40.9%)`. Until 0.12 a token held the numbers of an HSL color without the
 * function, "208 88% 40.9%". Those are still read, and written out as `hsl()`.
 */

const round = (value: number) => Math.round(value * 10) / 10;
// Numbers without a function around them: "208 88% 40.9%", and also "208deg, 88%, 40.9%".
const BARE_HSL = /^[-+.\d][^()#]*$/;

/** A color an app gave us, as a complete CSS color. Turns the old "208 88% 40.9%" into `hsl()`. */
export function toColor(value: string): string {
  return BARE_HSL.test(value.trim()) ? `hsl(${value.trim()})` : value;
}

/**
 * Whether we can work with the color: hex with three or six digits, `hsl()` and `oklch()`. Other
 * colors, such as `rgb()` and names, are used as they are given.
 */
export function canRead(color: string): boolean {
  try {
    toRgb(color);
    return true;
  } catch {
    return false;
  }
}

function hslToRgb(hue: number, s: number, l: number): [number, number, number] {
  const h = ((hue % 360) + 360) % 360;
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    return l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [channel(0), channel(8), channel(4)];
}

function oklchToRgb(l: number, c: number, h: number): [number, number, number] {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const [x, y, z] = [
    l + 0.3963377774 * a + 0.2158037573 * b,
    l - 0.1055613458 * a - 0.0638541728 * b,
    l - 0.0894841775 * a - 1.291485548 * b,
  ].map((value) => value ** 3);
  return [
    4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z,
    -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z,
    -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z,
  ].map((value) => {
    const clipped = Math.min(1, Math.max(0, value));
    return clipped <= 0.0031308 ? 12.92 * clipped : 1.055 * clipped ** (1 / 2.4) - 0.055;
  }) as [number, number, number];
}

/** Red, green and blue from 0 to 1, of a hex, `hsl()` or `oklch()` color. */
export function toRgb(color: string): [number, number, number] {
  const value = toColor(color).trim();
  if (value.startsWith("#")) {
    const digits = value.slice(1).replace(/^(.)(.)(.)$/, "$1$1$2$2$3$3");
    if (!/^[\da-f]{6}$/i.test(digits)) {
      throw new Error(`"${color}" is not a color. Write it as #rrggbb.`);
    }
    return [0, 2, 4].map((i) => parseInt(digits.slice(i, i + 2), 16) / 255) as [
      number,
      number,
      number,
    ];
  }
  const [, name, inner] = /^(hsl|oklch)\(([^)]+)\)$/.exec(value) ?? [];
  const parts = inner?.split(/[\s,/]+/).map((part) => parseFloat(part));
  if (!parts || parts.length < 3 || parts.slice(0, 3).some(Number.isNaN)) {
    throw new Error(
      `"${color}" is not a color we can read. Write it as #rrggbb, hsl() or oklch().`
    );
  }
  const [a, b, c] = parts;
  if (name === "hsl") return hslToRgb(a, b, c);
  // Lightness may be a percentage.
  return oklchToRgb(/^[\d.]+%/.test(inner.trim()) ? a / 100 : a, b, c);
}

/** Hue, saturation and lightness of any color we can read. */
export function toHsl(color: string): [number, number, number] {
  const value = toColor(color).trim();
  const written = /^hsl\(([\d.]+) ([\d.]+)% ([\d.]+)%\)$/.exec(value);
  // As written, so that a color keeps its hue when it has no saturation left.
  if (written) return [Number(written[1]), Number(written[2]), Number(written[3])];
  const [r, g, b] = toRgb(value);
  const max = Math.max(r, g, b);
  const range = max - Math.min(r, g, b);
  const l = max - range / 2;
  const s = range === 0 ? 0 : range / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (range > 0) {
    if (max === r) h = ((g - b) / range + 6) % 6;
    else if (max === g) h = (b - r) / range + 2;
    else h = (r - g) / range + 4;
  }
  return [round(h * 60), round(s * 100), round(l * 100)];
}

/** A color from hue, saturation and lightness. */
export const hsl = (h: number, s: number, l: number) => `hsl(${h} ${s}% ${l}%)`;

/** Turns "#1a7f4b" or "#174" into `hsl()`. */
export function hexToHsl(hex: string): string {
  if (!hex.startsWith("#")) throw new Error(`"${hex}" is not a color. Write it as #rrggbb.`);
  return hsl(...toHsl(hex));
}

function luminance(color: string): number {
  const [r, g, b] = toRgb(color).map((value) =>
    value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast between two colors, from 1 to 21. */
export function contrast(a: string, b: string): number {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

/** Makes a color darker or lighter, only as much as needed to reach `min` against all the others. */
export function makeReadable(
  given: string,
  against: string[],
  direction: "darker" | "lighter",
  min = 4.5
) {
  // A color we cannot read is left as it is.
  if (!canRead(given)) return given;
  const [h, s, l] = toHsl(given);
  const [step, end] = direction === "darker" ? [-0.5, 0] : [0.5, 100];
  let lightness = l;
  let color = toColor(given);
  while (lightness !== end && against.some((other) => contrast(color, other) < min)) {
    lightness = Math.min(100, Math.max(0, round(lightness + step)));
    color = hsl(h, s, lightness);
  }
  return color;
}
