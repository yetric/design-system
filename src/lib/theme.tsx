"use client";

import * as React from "react";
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
] as const;

export type PrimaryColor = (typeof PRIMARY_COLORS)[number];

export interface ColorStop {
  /** HSL channel values for --primary, e.g. "208 88% 40.9%" */
  primary: string;
  /** HSL channel values for --primary-foreground */
  foreground: string;
}

export interface ColorPaletteEntry {
  light: ColorStop;
  dark: ColorStop;
}

const WHITE = "0 0% 100%";
const DARK = "240 6% 7%"; // Radix slate-1 (dark)

/** Step 11 of the matching Radix scale; `grape` is Radix purple. Labels reach at least 4.5:1. */
export const COLOR_PALETTES: Record<PrimaryColor, ColorPaletteEntry> = {
  blue: {
    light: { primary: "208 88% 40.9%", foreground: WHITE },
    dark: { primary: "210 100% 72%", foreground: DARK },
  },
  violet: {
    light: { primary: "252 43% 52%", foreground: WHITE },
    dark: { primary: "253 100% 82.7%", foreground: DARK },
  },
  green: {
    light: { primary: "154 60% 30.5%", foreground: WHITE },
    dark: { primary: "151 65% 54%", foreground: DARK },
  },
  red: {
    light: { primary: "358 65% 49%", foreground: WHITE },
    dark: { primary: "1.7 100% 78.6%", foreground: DARK },
  },
  orange: {
    light: { primary: "23 100% 36.9%", foreground: WHITE },
    dark: { primary: "26 100% 67%", foreground: DARK },
  },
  teal: {
    light: { primary: "172 100% 24.2%", foreground: WHITE },
    dark: { primary: "170 90.3% 44.5%", foreground: DARK },
  },
  pink: {
    light: { primary: "322 65% 46%", foreground: WHITE },
    dark: { primary: "326.8 100% 77.6%", foreground: DARK },
  },
  grape: {
    light: { primary: "272 45% 49%", foreground: WHITE },
    dark: { primary: "271.8 100% 80.8%", foreground: DARK },
  },
  indigo: {
    light: { primary: "226 55.7% 50.4%", foreground: WHITE },
    dark: { primary: "228 100% 81%", foreground: DARK },
  },
  cyan: {
    light: { primary: "192 81% 31.5%", foreground: WHITE },
    dark: { primary: "190 75% 60%", foreground: DARK },
  },
  lime: {
    light: { primary: "84.9 45% 32%", foreground: WHITE },
    dark: { primary: "80 70% 66%", foreground: DARK },
  },
  yellow: {
    light: { primary: "41 100% 28.8%", foreground: WHITE },
    dark: { primary: "53 90% 62%", foreground: DARK },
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

// ─── ThemeConfig ──────────────────────────────────────────────────────────────

export interface ThemeConfig {
  /**
   * The brand color: one of the ready-made palettes, or your own values for light and dark mode.
   * Defaults to blue. Check that the foreground reaches 4.5:1 on the color.
   *
   * @example
   * { light: { primary: "262 60% 45%", foreground: "0 0% 100%" }, dark: { … } }
   */
  primaryColor?: PrimaryColor | ColorPaletteEntry;
  /**
   * Base border radius: sets --radius (which --radius-control follows) and --radius-card.
   * When omitted, the base is 0.5rem and cards are 1rem.
   */
  radius?: RadiusPreset;
  /** CSS font-family string for body text. E.g. `'"Inter", sans-serif'` */
  fontSans?: string;
  /** CSS font-family string for headings. E.g. `'"Cal Sans", sans-serif'` */
  fontHeading?: string;
  /** Change steps of the spacing scale used by the layout props. */
  spacing?: Partial<Record<Exclude<Spacing, "none">, string>>;
}

/** The CSS for a theme config. ThemeProvider renders it, so it is in place on the first paint. */
export function themeConfigCss(config: ThemeConfig): string {
  const root: string[] = [];
  const dark: string[] = [];
  const palette =
    typeof config.primaryColor === "string"
      ? COLOR_PALETTES[config.primaryColor]
      : config.primaryColor;

  if (palette) {
    const colors = ({ primary, foreground }: ColorStop) => [
      `--primary:${primary}`,
      `--primary-foreground:${foreground}`,
      `--ring:${primary}`,
    ];
    root.push(...colors(palette.light));
    dark.push(...colors(palette.dark));
  }
  if (config.radius) {
    root.push(`--radius:${RADIUS_VALUES[config.radius]}`);
    root.push(`--radius-card:${RADIUS_VALUES[config.radius]}`);
  }
  if (config.fontSans) root.push(`--font-sans:${config.fontSans}`);
  if (config.fontHeading) root.push(`--font-heading:${config.fontHeading}`);
  for (const [name, value] of Object.entries(config.spacing ?? {})) {
    root.push(`--space-${name}:${value}`);
  }

  const css =
    (root.length ? `:root{${root.join(";")}}` : "") +
    (dark.length ? `.dark{${dark.join(";")}}` : "");
  // Keep a value from closing the style element.
  return css.replace(/</g, "\\3c ");
}

// ─── Stored preference ────────────────────────────────────────────────────────

const STORAGE_KEY = "yetric-ui-theme";
const isTheme = (value: unknown): value is Theme =>
  value === "light" || value === "dark" || value === "system";

/** Holds the choice when the browser blocks storage. */
const memory = new Map<string, Theme>();
const listeners = new Set<() => void>();

function readTheme(key: string): Theme | undefined {
  try {
    const stored = window.localStorage.getItem(key);
    if (isTheme(stored)) return stored;
    return undefined;
  } catch {
    return memory.get(key);
  }
}

function writeTheme(key: string, theme: Theme) {
  try {
    window.localStorage.setItem(key, theme);
  } catch {
    memory.set(key, theme);
  }
  listeners.forEach((listener) => listener());
}

function subscribeToTheme(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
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
    subscribeToTheme,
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

  const setTheme = React.useCallback((next: Theme) => writeTheme(storageKey, next), [storageKey]);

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
