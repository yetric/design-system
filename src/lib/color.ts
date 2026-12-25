/** Color helpers for tokens, which are HSL values without the function: "208 88% 40.9%". */

const round = (value: number) => Math.round(value * 10) / 10;

/** Turns "#1a7f4b" or "#174" into token format. */
export function hexToHsl(hex: string): string {
  const digits = hex.slice(1).replace(/^(.)(.)(.)$/, "$1$1$2$2$3$3");
  if (!hex.startsWith("#") || !/^[\da-f]{6}$/i.test(digits)) {
    throw new Error(`"${hex}" is not a color. Write it as #rrggbb.`);
  }
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(digits.slice(i, i + 2), 16) / 255);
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
  return `${round(h * 60)} ${round(s * 100)}% ${round(l * 100)}%`;
}

function luminance(hsl: string): number {
  const [h, s, l] = hsl.split(" ").map((part) => parseFloat(part));
  const a = (s / 100) * Math.min(l / 100, 1 - l / 100);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    const value = l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(0) + 0.7152 * channel(8) + 0.0722 * channel(4);
}

/** WCAG contrast between two token values, from 1 to 21. */
export function contrast(a: string, b: string): number {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

/** Makes a color darker or lighter, only as much as needed to reach `min` against all the others. */
export function makeReadable(
  hsl: string,
  against: string[],
  direction: "darker" | "lighter",
  min = 4.5
) {
  const [h, s, l] = hsl.split(" ");
  const [step, end] = direction === "darker" ? [-0.5, 0] : [0.5, 100];
  let lightness = parseFloat(l);
  let color = hsl;
  while (lightness !== end && against.some((other) => contrast(color, other) < min)) {
    lightness = Math.min(100, Math.max(0, round(lightness + step)));
    color = `${h} ${s} ${lightness}%`;
  }
  return color;
}
