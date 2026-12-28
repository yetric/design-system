"use client";

import * as React from "react";
import { canRead, contrast, hexToHsl, hsl, makeReadable, toColor, toHsl } from "./color";
import { neutralTokens, tintedTokens, type Neutral } from "./neutral";
import { readChoice, subscribeToChoices, writeChoice } from "./stored-choice";
import type { Spacing } from "./style-props";

// ─── Light / dark mode ────────────────────────────────────────────────────────

export type Theme = "light" | "dark" | "system";

export function applyTheme(theme: "light" | "dark"): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  if (theme === "dark") {
    root.classList.add("dark");
  }
}

export function getSystemTheme(): "light" | "dark" {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

// ─── Primary color palette ────────────────────────────────────────────────────

export const PRIMARY_COLORS = [
  "blue",
  "violet",
  "green",
  "red",
  "orange",
  "teal",
  "pink",
  "grape",
  "indigo",
  "cyan",
  "lime",
  "yellow",
  "ink",
] as const;

export type PrimaryColor = (typeof PRIMARY_COLORS)[number];

export interface ColorStop {
  /**
   * The color for --primary: `oklch(0.5 0.085 196)`, `hsl(208 88% 40.9%)` or a hex color. Other
   * forms, such as `rgb()` and names, work too, but a tint or a header in the brand color is not
   * worked out from them.
   */
  primary: string;
  /** The color for --primary-foreground. */
  foreground: string;
  /**
   * The color under the pointer. Without it the color moves toward the text color, which
   * shows nothing when the brand color is the text color.
   */
  hover?: string;
}

export interface ColorPaletteEntry {
  light: ColorStop;
  dark: ColorStop;
}

const WHITE = "oklch(1 0 0)";
const DARK = "hsl(240 6% 7%)"; // Radix slate-1 (dark)

/** The brand color of the library itself, the same as in tokens.css. */
export const DEFAULT_PRIMARY: ColorPaletteEntry = {
  light: { primary: "oklch(0.499 0.085 196)", foreground: WHITE },
  dark: { primary: "oklch(0.8 0.136 196.1)", foreground: "oklch(0.16 0.027 205.6)" },
};

/** Step 11 of the matching Radix scale; `grape` is Radix purple. Labels reach at least 4.5:1. */
export const COLOR_PALETTES: Record<PrimaryColor, ColorPaletteEntry> = {
  blue: {
    light: { primary: "hsl(208 88% 40.9%)", foreground: WHITE },
    dark: { primary: "hsl(210 100% 72%)", foreground: DARK },
  },
  violet: {
    light: { primary: "hsl(252 43% 52%)", foreground: WHITE },
    dark: { primary: "hsl(253 100% 82.7%)", foreground: DARK },
  },
  green: {
    light: { primary: "hsl(154 60% 30.4%)", foreground: WHITE },
    dark: { primary: "hsl(151 65% 54%)", foreground: DARK },
  },
  red: {
    light: { primary: "hsl(358 65% 49%)", foreground: WHITE },
    dark: { primary: "hsl(1.7 100% 78.6%)", foreground: DARK },
  },
  orange: {
    light: { primary: "hsl(23 100% 36.9%)", foreground: WHITE },
    dark: { primary: "hsl(26 100% 67%)", foreground: DARK },
  },
  teal: {
    light: { primary: "hsl(172 100% 24.2%)", foreground: WHITE },
    dark: { primary: "hsl(170 90.3% 44.5%)", foreground: DARK },
  },
  pink: {
    light: { primary: "hsl(322 65% 46%)", foreground: WHITE },
    dark: { primary: "hsl(326.8 100% 77.6%)", foreground: DARK },
  },
  grape: {
    light: { primary: "hsl(272 45% 49%)", foreground: WHITE },
    dark: { primary: "hsl(271.8 100% 80.8%)", foreground: DARK },
  },
  indigo: {
    light: { primary: "hsl(226 55.7% 50.4%)", foreground: WHITE },
    dark: { primary: "hsl(228 100% 81%)", foreground: DARK },
  },
  cyan: {
    light: { primary: "hsl(192 81% 31.5%)", foreground: WHITE },
    dark: { primary: "hsl(190 75% 60%)", foreground: DARK },
  },
  lime: {
    light: { primary: "hsl(84.9 45% 32%)", foreground: WHITE },
    dark: { primary: "hsl(80 70% 66%)", foreground: DARK },
  },
  yellow: {
    light: { primary: "hsl(41 100% 28.8%)", foreground: WHITE },
    dark: { primary: "hsl(53 90% 62%)", foreground: DARK },
  },
  // No color: almost black in light mode and almost white in dark mode.
  ink: {
    light: { primary: "hsl(220 14% 14%)", foreground: WHITE, hover: "hsl(220 9% 32%)" },
    dark: { primary: "hsl(220 12% 92%)", foreground: DARK, hover: "hsl(220 8% 74%)" },
  },
};

// ─── Radius presets ───────────────────────────────────────────────────────────

export const RADIUS_PRESETS = ["none", "xs", "sm", "md", "lg", "xl", "full"] as const;
export type RadiusPreset = (typeof RADIUS_PRESETS)[number];

export const RADIUS_VALUES: Record<RadiusPreset, string> = {
  none: "0rem",
  xs: "0.25rem",
  sm: "0.375rem",
  md: "0.5rem",
  lg: "0.75rem",
  xl: "1rem",
  full: "9999px",
};

export type HexColor = `#${string}`;

type Mode = "light" | "dark";

/** The brand color as given, before it is made readable. */
function givenColor(color: ThemeConfig["primaryColor"] = DEFAULT_PRIMARY, mode: Mode): string {
  const value = typeof color === "string" ? color : color[mode];
  if (typeof value === "object") return toColor(value.primary);
  return value.startsWith("#")
    ? hexToHsl(value)
    : COLOR_PALETTES[value as PrimaryColor][mode].primary;
}

// The grays of the library have its own brand color in them. With another brand color they would
// look wrong, so then the grays are slate unless the app chooses.
function surfaceTokens({ neutral = "slate", tint, primaryColor }: ThemeConfig, mode: Mode) {
  if (!tint) return neutralTokens(neutral, mode);
  const color = tint === true ? givenColor(primaryColor, mode) : givenColor(tint, mode);
  // A tint is worked out from the color, so it needs one we can read.
  return canRead(color) ? tintedTokens(neutral, mode, color) : neutralTokens(neutral, mode);
}

/** The brand color for one mode, readable on the config's backgrounds. */
export function resolvePrimary(config: ThemeConfig, mode: Mode): ColorStop {
  const { primaryColor } = config;
  const own = typeof primaryColor === "object" ? primaryColor[mode] : undefined;
  // Until 0.12 these were the numbers of an HSL color, so those are still taken.
  if (typeof own === "object") {
    return { ...own, primary: toColor(own.primary), foreground: toColor(own.foreground) };
  }
  const foreground = mode === "light" ? WHITE : DARK;
  const { background, card, muted } = surfaceTokens(config, mode);
  return {
    primary: makeReadable(
      givenColor(primaryColor, mode),
      [foreground, background, card, muted],
      mode === "light" ? "darker" : "lighter"
    ),
    foreground,
  };
}

/** Tokens inside a header in the brand color. A single hex color is the same in both modes. */
function headerTokens({ primaryColor }: ThemeConfig, mode: Mode): string {
  const given = givenColor(primaryColor, mode);
  if (!canRead(given)) {
    // Nothing to work out from, so the header gets the color and the text color as given.
    const own = typeof primaryColor === "object" ? primaryColor[mode] : undefined;
    const text = typeof own === "object" ? toColor(own.foreground) : WHITE;
    return [
      `--card:${given}`,
      `--border:${given}`,
      `--accent:color-mix(in srgb, ${given} 82%, ${text})`,
      ...["foreground", "muted-foreground", "accent-foreground", "ring"].map(
        (n) => `--${n}:${text}`
      ),
    ].join(";");
  }
  // White looks right on most brand colors, so a color that nearly allows it is made slightly darker.
  const text = contrast(given, WHITE) >= 3.9 ? WHITE : DARK;
  const color = makeReadable(given, [text], text === WHITE ? "darker" : "lighter");
  const [h, s, lightness] = toHsl(color);
  // The selected page: away from the text color, except when there is no room left.
  const shift = text === WHITE && lightness > 20 ? -9 : 14;
  const selected = hsl(h, s, Math.min(96, lightness + shift));
  return [
    `--card:${color}`,
    `--border:${color}`,
    `--accent:${selected}`,
    ...["foreground", "muted-foreground", "accent-foreground", "ring"].map((n) => `--${n}:${text}`),
  ].join(";");
}

/**
 * A look in black and white: the brand color is ink, and the grays have no color in them. What has
 * color is then status and charts.
 */
export const MONOCHROME = { primaryColor: "ink", neutral: "gray" } as const satisfies ThemeConfig;

// ─── ThemeConfig ──────────────────────────────────────────────────────────────

export interface ThemeConfig {
  /**
   * The brand color: a hex color such as "#1a7f4b", one per mode, or a ready-made palette. Hex colors
   * are made darker in light mode and lighter in dark mode, until text in and on them reaches 4.5:1.
   * Values for both color and foreground are used as they are. Defaults to the turquoise of the
   * library.
   */
  primaryColor?: PrimaryColor | HexColor | { light: HexColor; dark: HexColor } | ColorPaletteEntry;
  /**
   * Tone of the grays in backgrounds, text and borders. Without it, and without a brand color, the
   * grays are those of the library, which have a little of its turquoise in them. With a brand
   * color it defaults to "slate".
   */
  neutral?: Neutral;
  /**
   * Colors backgrounds and borders with the brand color, or with another color, which can differ
   * between light and dark mode. Text stays readable on them.
   */
  tint?: boolean | HexColor | { light: HexColor; dark: HexColor };
  /** "brand" gives the header of `AppShell` the brand color. Defaults to "plain". */
  header?: "plain" | "brand";
  /**
   * Base border radius: sets --radius (which --radius-control follows) and --radius-card.
   * When omitted, the base is 0.5rem and cards are 1rem.
   */
  radius?: RadiusPreset;
  /** Radius of buttons and fields, when it differs from `radius`. "full" gives pills. */
  controlRadius?: RadiusPreset;
  /** Radius of cards and dialogs, when it differs from `radius`. */
  cardRadius?: RadiusPreset;
  /** CSS font-family string for body text. E.g. `'"Inter", sans-serif'` */
  fontSans?: string;
  /** CSS font-family string for headings. Defaults to `fontSans`. */
  fontHeading?: string;
  /** CSS font-family string for code. */
  fontMono?: string;
  /** Change steps of the spacing scale used by the layout props. */
  spacing?: Partial<Record<Exclude<Spacing, "none">, string>>;
}

/**
 * The CSS for a theme config. ThemeProvider renders it, so it is in place on the first paint.
 * `scope` is a selector that <html> must also match.
 */
export function themeConfigCss(config: ThemeConfig, scope = ""): string {
  const root: string[] = [];
  const dark: string[] = [];
  // Slate grays that the app did not ask for. They have no weight, so the app's own stylesheet
  // still wins over them, as it does over the grays of the library.
  const quiet: Record<Mode, string[]> = { light: [], dark: [] };
  const { neutral, tint, primaryColor, header } = config;
  if (neutral || tint || primaryColor) {
    const tokens = (mode: Mode) =>
      Object.entries(surfaceTokens(config, mode)).map(([name, value]) => `--${name}:${value}`);
    const isAsked = Boolean(neutral || tint);
    (isAsked ? root : quiet.light).push(...tokens("light"));
    (isAsked ? dark : quiet.dark).push(...tokens("dark"));
  }
  const named =
    typeof primaryColor === "string" && !primaryColor.startsWith("#")
      ? COLOR_PALETTES[primaryColor as PrimaryColor]
      : undefined;
  if (named?.light.hover) root.push(`--primary-hover:${named.light.hover}`);
  if (named?.dark.hover) dark.push(`--primary-hover:${named.dark.hover}`);
  // A link in ink looks like the text around it, so it is underlined.
  if (primaryColor === "ink") root.push("--link-underline:underline");

  if (primaryColor || tint) {
    const colors = ({ primary, foreground }: ColorStop) => [
      `--primary:${primary}`,
      `--primary-foreground:${foreground}`,
      `--ring:${primary}`,
    ];
    root.push(...colors(resolvePrimary(config, "light")));
    dark.push(...colors(resolvePrimary(config, "dark")));
  }
  const { radius, controlRadius, cardRadius = radius } = config;
  if (radius) root.push(`--radius:${RADIUS_VALUES[radius]}`);
  if (controlRadius) root.push(`--radius-control:${RADIUS_VALUES[controlRadius]}`);
  if (cardRadius) root.push(`--radius-card:${RADIUS_VALUES[cardRadius]}`);
  if (config.fontSans) root.push(`--font-sans:${config.fontSans}`);
  const fontHeading = config.fontHeading ?? config.fontSans;
  if (fontHeading) root.push(`--font-heading:${fontHeading}`);
  if (config.fontMono) root.push(`--font-mono:${config.fontMono}`);
  for (const [name, value] of Object.entries(config.spacing ?? {})) {
    root.push(`--space-${name}:${value}`);
  }

  const css =
    (quiet.light.length ? `:where(:root${scope}){${quiet.light.join(";")}}` : "") +
    (quiet.dark.length ? `:where(.dark${scope}){${quiet.dark.join(";")}}` : "") +
    (root.length ? `:root${scope}{${root.join(";")}}` : "") +
    (dark.length ? `.dark${scope}{${dark.join(";")}}` : "") +
    (header === "brand"
      ? `:root${scope} [data-app-header]{${headerTokens(config, "light")}}` +
        `.dark${scope} [data-app-header]{${headerTokens(config, "dark")}}`
      : "");
  // Keep a value from closing the style element.
  return css.replace(/</g, "\\3c ");
}

// ─── Stored preference ────────────────────────────────────────────────────────

const STORAGE_KEY = "yetric-ui-theme";
const isTheme = (value: unknown): value is Theme =>
  value === "light" || value === "dark" || value === "system";

function readTheme(key: string): Theme | undefined {
  const stored = readChoice(key);
  return isTheme(stored) ? stored : undefined;
}

function subscribeToSystem(listener: () => void) {
  if (typeof window.matchMedia !== "function") return () => {};
  const query = window.matchMedia("(prefers-color-scheme: dark)");
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

// ─── Context ──────────────────────────────────────────────────────────────────

interface ThemeContextValue {
  theme: Theme;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: Theme) => void;
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  children: React.ReactNode;
  /** Initial theme. Defaults to "system". */
  defaultTheme?: Theme;
  /** localStorage key. Defaults to "yetric-ui-theme". */
  storageKey?: string;
  /** Design token overrides applied as CSS custom properties. */
  config?: ThemeConfig;
  /** For a strict Content-Security-Policy. */
  nonce?: string;
}

export function ThemeProvider({
  children,
  defaultTheme = "system",
  storageKey = STORAGE_KEY,
  config,
  nonce,
}: ThemeProviderProps) {
  const theme = React.useSyncExternalStore(
    subscribeToChoices,
    () => readTheme(storageKey) ?? defaultTheme,
    () => defaultTheme
  );
  const systemTheme = React.useSyncExternalStore(
    subscribeToSystem,
    getSystemTheme,
    () => "light" as const
  );
  const resolvedTheme = theme === "system" ? systemTheme : theme;

  React.useEffect(() => {
    // Read again: during hydration the rendered value is still the server's.
    const current = readTheme(storageKey) ?? defaultTheme;
    applyTheme(current === "system" ? getSystemTheme() : current);
  }, [resolvedTheme, storageKey, defaultTheme]);

  const setTheme = React.useCallback((next: Theme) => writeChoice(storageKey, next), [storageKey]);

  const value = React.useMemo(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme, setTheme]
  );
  const css = config ? themeConfigCss(config) : "";

  return (
    <ThemeContext.Provider value={value}>
      {css && <style nonce={nonce} dangerouslySetInnerHTML={{ __html: css }} />}
      {children}
    </ThemeContext.Provider>
  );
}

/** Access and update the current theme. Must be used inside <ThemeProvider>. */
export function useTheme(): ThemeContextValue {
  const ctx = React.useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within a <ThemeProvider>");
  }
  return ctx;
}
