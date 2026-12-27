import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { contrast, hexToHsl } from "../lib/color";
import { NEUTRALS, neutralTokens, STATUS_COLORS } from "../lib/neutral";
import { COLOR_PALETTES } from "../lib/theme";

const css = readFileSync("src/styles/tokens.css", "utf8");

function readTokens(selector: string): Record<string, string> {
  const start = css.indexOf(`\n${selector} {`);
  const block = css.slice(start, css.indexOf("\n}", start));
  return Object.fromEntries(
    [...block.matchAll(/--([\w-]+):\s*([\d.]+ [\d.]+% [\d.]+%);/g)].map((m) => [m[1], m[2]])
  );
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

  it("chart colors are at least 3:1", () => {
    const start = css.indexOf(`\n${selector} {`);
    const block = css.slice(start, css.indexOf("\n}", start));
    const colors = [...block.matchAll(/--chart-\d: (#[0-9a-f]{6});/g)].map(([, color]) => color);
    expect(colors).toHaveLength(6);
    for (const color of colors) {
      for (const surface of [tokens.background, tokens.card, tokens.muted]) {
        expect(contrast(hexToHsl(color), surface), `${color} on ${surface}`).toBeGreaterThanOrEqual(
          3
        );
      }
    }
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

  describe.each(NEUTRALS)("with the %s gray tone", (neutral) => {
    const own = { ...tokens, ...neutralTokens(neutral, mode) };
    const surfaces = [own.background, own.card, own.muted];

    it("keeps text at 4.5:1 or better, and field borders at 3:1", () => {
      for (const surface of [...surfaces, own.secondary, own.accent]) {
        expect(contrast(own.foreground, surface)).toBeGreaterThanOrEqual(4.5);
      }
      for (const text of ["muted-foreground", "destructive", "warning", "success", "info"]) {
        for (const surface of surfaces) {
          expect(contrast(own[text], surface), text).toBeGreaterThanOrEqual(4.5);
        }
      }
      expect(contrast(own.input, own.background)).toBeGreaterThanOrEqual(3);
    });
  });

  it("has slate as the default gray tone", () => {
    for (const [name, value] of Object.entries(neutralTokens("slate", mode))) {
      expect(contrast(value, tokens[name]), name).toBeLessThan(1.03);
    }
  });

  it("has the same status colors in TypeScript", () => {
    expect(tokens).toMatchObject(STATUS_COLORS[mode]);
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
