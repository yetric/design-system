"use client";

import * as React from "react";
import { BreakpointsContext, DEFAULT_BREAKPOINTS, type Breakpoints } from "./breakpoints";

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

interface ColorStop {
  /** HSL channel values for --primary, e.g. "208 88% 43%" */
  primary: string;
  /** HSL channel values for --primary-foreground */
  foreground: string;
}

interface ColorPaletteEntry {
  light: ColorStop;
  dark: ColorStop;
}

const WHITE = "0 0% 100%";
const DARK = "240 6% 7%"; // Radix slate-1 (dark)

/** Step 11 of the matching Radix scale; `grape` is Radix purple. Labels reach at least 4.5:1. */
export const COLOR_PALETTES: Record<PrimaryColor, ColorPaletteEntry> = {
  blue: {
    light: { primary: "208 88% 43%", foreground: WHITE },
    dark: { primary: "210 100% 72%", foreground: DARK },
  },
  violet: {
    light: { primary: "252 43% 52%", foreground: WHITE },
    dark: { primary: "253 100% 82.7%", foreground: DARK },
  },
  green: {
    light: { primary: "154 60% 32%", foreground: WHITE },
    dark: { primary: "151 65% 54%", foreground: DARK },
  },
  red: {
    light: { primary: "358 65% 49%", foreground: WHITE },
    dark: { primary: "1.7 100% 78.6%", foreground: DARK },
  },
  orange: {
    light: { primary: "23 100% 40%", foreground: WHITE },
    dark: { primary: "26 100% 67%", foreground: DARK },
  },
  teal: {
    light: { primary: "172 100% 26%", foreground: WHITE },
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
    light: { primary: "192 81% 33%", foreground: WHITE },
    dark: { primary: "190 75% 60%", foreground: DARK },
  },
  lime: {
    light: { primary: "84.9 45% 33.5%", foreground: WHITE },
    dark: { primary: "80 70% 66%", foreground: DARK },
  },
  yellow: {
    light: { primary: "41 100% 31%", foreground: WHITE },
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
  /** Primary brand color. Defaults to the value in globals.css (blue). */
  primaryColor?: PrimaryColor;
  /**
   * Base border radius: sets --radius (which --radius-control follows) and --radius-card.
   * When omitted, the base is 0.5rem and cards are 1rem.
   */
  radius?: RadiusPreset;
  /** CSS font-family string for body text. E.g. `'"Inter", sans-serif'` */
  fontSans?: string;
  /** CSS font-family string for headings. E.g. `'"Cal Sans", sans-serif'` */
  fontHeading?: string;
  /**
   * Override the responsive breakpoints (min-width in px) used by layout
   * components such as Grid. Unspecified keys fall back to the defaults.
   *
   * @example
   * { sm: 480, md: 720, lg: 960 }
   */
  breakpoints?: Partial<Breakpoints>;
}

const RADIUS_PROPERTIES = ["--radius", "--radius-card"];
const CONFIG_STYLE_ID = "yetric-ui-theme-config";

export function applyConfig(config: ThemeConfig): void {
  const root = document.documentElement;

  // — Radius & fonts via inline custom props (no light/dark split needed)
  if (config.radius !== undefined) {
    for (const name of RADIUS_PROPERTIES) {
      root.style.setProperty(name, RADIUS_VALUES[config.radius]);
    }
  }
  if (config.fontSans !== undefined) {
    root.style.setProperty("--font-sans", config.fontSans);
  }
  if (config.fontHeading !== undefined) {
    root.style.setProperty("--font-heading", config.fontHeading);
  }

  // — Primary color: must handle :root and .dark separately → inject <style>
  let el = document.getElementById(CONFIG_STYLE_ID) as HTMLStyleElement | null;

  if (!config.primaryColor) {
    el?.remove();
    return;
  }

  const p = COLOR_PALETTES[config.primaryColor];
  const css = `
:root {
  --primary: ${p.light.primary};
  --primary-foreground: ${p.light.foreground};
  --ring: ${p.light.primary};
}
.dark {
  --primary: ${p.dark.primary};
  --primary-foreground: ${p.dark.foreground};
  --ring: ${p.dark.primary};
}`.trim();

  if (!el) {
    el = document.createElement("style");
    el.id = CONFIG_STYLE_ID;
    document.head.appendChild(el);
  }
  el.textContent = css;
}

export function removeConfig(): void {
  document.getElementById(CONFIG_STYLE_ID)?.remove();
  const root = document.documentElement;
  for (const name of RADIUS_PROPERTIES) root.style.removeProperty(name);
  root.style.removeProperty("--font-sans");
  root.style.removeProperty("--font-heading");
}

// ─── Context ──────────────────────────────────────────────────────────────────

const STORAGE_KEY = "yetric-ui-theme";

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
}

export function ThemeProvider({
  children,
  defaultTheme = "system",
  storageKey = STORAGE_KEY,
  config,
}: ThemeProviderProps) {
  const [theme, setThemeState] = React.useState<Theme>(() => {
    if (typeof window === "undefined") return defaultTheme;
    return (localStorage.getItem(storageKey) as Theme | null) ?? defaultTheme;
  });

  const resolvedTheme = React.useMemo<"light" | "dark">(() => {
    if (theme === "system") {
      if (typeof window === "undefined") return "light";
      return getSystemTheme();
    }
    return theme;
  }, [theme]);

  const breakpointsKey = JSON.stringify(config?.breakpoints);
  const breakpoints = React.useMemo<Breakpoints>(
    () => ({ ...DEFAULT_BREAKPOINTS, ...config?.breakpoints }),
    // breakpointsKey is a stable primitive derived from the config object
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [breakpointsKey]
  );

  React.useEffect(() => {
    applyTheme(resolvedTheme);
  }, [resolvedTheme]);

  React.useEffect(() => {
    if (theme !== "system") return;
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => applyTheme(getSystemTheme());
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [theme]);

  React.useEffect(() => {
    if (config) applyConfig(config);
    return () => removeConfig();
  }, [config]);

  const setTheme = React.useCallback(
    (next: Theme) => {
      localStorage.setItem(storageKey, next);
      setThemeState(next);
    },
    [storageKey]
  );

  return (
    <BreakpointsContext.Provider value={breakpoints}>
      <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
        {children}
      </ThemeContext.Provider>
    </BreakpointsContext.Provider>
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
