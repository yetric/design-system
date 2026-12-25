import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COLOR_PALETTES } from "../lib/theme";

const css = readFileSync("src/styles/tokens.css", "utf8");

function readTokens(selector: string): Record<string, string> {
  const start = css.indexOf(`\n${selector} {`);
  const block = css.slice(start, css.indexOf("\n}", start));
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+):\s*([\d.]+ [\d.]+% [\d.]+%);/g)].map((m) => [m[1], m[2]])
  );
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

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe.each([
  ["light", ":root"],
  ["dark", ".dark"],
] as const)("%s color tokens", (mode, selector) => {
  const tokens = readTokens(selector);
  const pairs = Object.keys(tokens)
    .filter((name) => `${name}-foreground` in tokens)
    .map((name) => [`${name}-foreground`, name]);

  it("reads the expected number of pairs", () => {
    expect(pairs).toHaveLength(10);
  });

  it.each([
    ...pairs,
    ["foreground", "background"],
    ["muted-foreground", "background"],
    ["muted-foreground", "card"],
    ["muted-foreground", "muted"],
    // Links, icons and status texts sit on all three surfaces.
    ...["primary", "destructive", "warning", "success", "info"].flatMap((color) =>
      ["background", "card", "muted"].map((surface) => [color, surface])
    ),
  ])("%s on %s is at least 4.5:1", (text, surface) => {
    expect(contrast(tokens[text], tokens[surface])).toBeGreaterThanOrEqual(4.5);
  });

  it.each(["input", "ring"])("%s on background is at least 3:1", (name) => {
    expect(contrast(tokens[name], tokens.background)).toBeGreaterThanOrEqual(3);
  });

  it.each(Object.entries(COLOR_PALETTES))("the %s palette is at least 4.5:1", (_name, palette) => {
    const { primary, foreground } = palette[mode];
    for (const other of [foreground, tokens.background, tokens.card, tokens.muted]) {
      expect(contrast(primary, other)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("uses the blue palette as the default primary", () => {
    expect(tokens.primary).toBe(COLOR_PALETTES.blue[mode].primary);
  });
});

it("only shows readable palettes in the docs", () => {
  const docs = readFileSync("docs/src/content/docs/theming/custom-theme.mdx", "utf8");
  const pairs = [
    ...docs.matchAll(/--primary:\s+([\d.% ]+);.*\n\s*--primary-foreground:\s*([\d.% ]+);/g),
  ];
  expect(pairs.length).toBeGreaterThanOrEqual(8);
  for (const [, primary, foreground] of pairs) {
    expect(contrast(primary, foreground), primary).toBeGreaterThanOrEqual(4.5);
  }
});
