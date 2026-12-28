import { render, screen, act } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, it, expect, beforeEach, vi } from "vitest";
import * as React from "react";
import { contrast, hexToHsl } from "./color";
import { NEUTRALS, neutralTokens } from "./neutral";
import {
  ThemeProvider,
  useTheme,
  themeConfigCss,
  COLOR_PALETTES,
  MONOCHROME,
  RADIUS_VALUES,
  type ThemeConfig,
} from "./theme";

// Helper: render a component that reads/writes the theme
function ThemeConsumer() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  return (
    <div>
      <span data-testid="theme">{theme}</span>
      <span data-testid="resolved">{resolvedTheme}</span>
      <button onClick={() => setTheme("dark")}>dark</button>
      <button onClick={() => setTheme("light")}>light</button>
      <button onClick={() => setTheme("system")}>system</button>
    </div>
  );
}

// Stub matchMedia
function stubMatchMedia(prefersDark: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn((query: string) => ({
      matches: query === "(prefers-color-scheme: dark)" ? prefersDark : false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  });
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.classList.remove("light", "dark");
  document.getElementById("yetric-ui-theme-config")?.remove();
  document.documentElement.style.removeProperty("--radius");
  document.documentElement.style.removeProperty("--font-sans");
  document.documentElement.style.removeProperty("--font-heading");
  stubMatchMedia(false);
});

describe("ThemeProvider", () => {
  it("defaults to system theme", () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );
    expect(screen.getByTestId("theme").textContent).toBe("system");
  });

  it("resolves system theme to light when OS is light", () => {
    stubMatchMedia(false);
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );
    expect(screen.getByTestId("resolved").textContent).toBe("light");
  });

  it("resolves system theme to dark when OS is dark", () => {
    stubMatchMedia(true);
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );
    expect(screen.getByTestId("resolved").textContent).toBe("dark");
  });

  it("applies dark class to documentElement when dark", () => {
    render(
      <ThemeProvider defaultTheme="dark">
        <ThemeConsumer />
      </ThemeProvider>
    );
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("removes dark class when switching to light", async () => {
    render(
      <ThemeProvider defaultTheme="dark">
        <ThemeConsumer />
      </ThemeProvider>
    );
    await act(async () => {
      screen.getByText("light").click();
    });
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("persists theme to localStorage", async () => {
    render(
      <ThemeProvider storageKey="test-theme">
        <ThemeConsumer />
      </ThemeProvider>
    );
    await act(async () => {
      screen.getByText("dark").click();
    });
    expect(localStorage.getItem("test-theme")).toBe("dark");
  });

  it("reads persisted theme from localStorage on mount", () => {
    localStorage.setItem("test-theme", "dark");
    render(
      <ThemeProvider storageKey="test-theme">
        <ThemeConsumer />
      </ThemeProvider>
    );
    expect(screen.getByTestId("theme").textContent).toBe("dark");
  });

  it("setTheme updates both the stored value and rendered output", async () => {
    render(
      <ThemeProvider>
        <ThemeConsumer />
      </ThemeProvider>
    );
    await act(async () => {
      screen.getByText("dark").click();
    });
    expect(screen.getByTestId("theme").textContent).toBe("dark");
    expect(screen.getByTestId("resolved").textContent).toBe("dark");
  });
});

describe("useTheme", () => {
  it("throws when used outside ThemeProvider", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<ThemeConsumer />)).toThrow(
      "useTheme must be used within a <ThemeProvider>"
    );
    spy.mockRestore();
  });
});

// ─── themeConfigCss ───────────────────────────────────────────────────────────

describe("themeConfigCss", () => {
  it("sets the base and card radius", () => {
    expect(themeConfigCss({ radius: "lg" })).toBe(":root{--radius:0.75rem;--radius-card:0.75rem}");
  });

  it("sets fonts and spacing", () => {
    const css = themeConfigCss({ fontSans: '"Inter", sans-serif', spacing: { xs: "6px" } });
    expect(css).toContain('--font-sans:"Inter", sans-serif');
    expect(css).toContain("--space-xs:6px");
  });

  it("sets a named color for light and dark mode", () => {
    const css = themeConfigCss({ primaryColor: "green" });
    expect(css).toContain(`}:root{--primary:${COLOR_PALETTES.green.light.primary};`);
    expect(css).toContain(`}.dark{--primary:${COLOR_PALETTES.green.dark.primary};`);
  });

  it("gives an app with its own brand color slate grays, not the turquoise ones of the library", () => {
    const css = themeConfigCss({ primaryColor: "green" });
    expect(css).toContain(`--background:${neutralTokens("slate", "light").background}`);
    expect(themeConfigCss({ radius: "lg" })).not.toContain("--background");
  });

  it("takes a color it cannot read as it is, also with a tint and a header in the brand color", () => {
    const css = themeConfigCss({
      primaryColor: {
        light: { primary: "rgb(26 127 75)", foreground: "white" },
        dark: { primary: "rgb(120 220 160)", foreground: "black" },
      },
      header: "brand",
      tint: true,
    });
    expect(css).toContain("--primary:rgb(26 127 75)");
    expect(css).toContain(":root [data-app-header]{--card:rgb(26 127 75);");
    expect(css).toContain("--foreground:white");
    expect(css).toContain(`--background:${neutralTokens("slate", "light").background}`);
  });

  it("gives those grays no weight, so the app's own stylesheet wins over them", () => {
    const css = themeConfigCss({ primaryColor: "green" });
    expect(css).toMatch(/^:where\(:root\)\{--background:[^}]+\}:where\(\.dark\)\{--background:/);
    expect(css).toMatch(/\}:root\{--primary:/);
    // Grays the app asked for are as before.
    expect(themeConfigCss({ primaryColor: "green", neutral: "sand" })).toMatch(
      /^:root\{--background:/
    );
    expect(themeConfigCss({ primaryColor: "green" }, '[data-look="A"]')).toContain(
      ':where(:root[data-look="A"]){--background:'
    );
  });

  it("has a brand color without color, for a look in black and white", () => {
    const css = themeConfigCss(MONOCHROME);
    expect(css).toContain(`--primary:${COLOR_PALETTES.ink.light.primary}`);
    expect(css).toContain(`--background:${neutralTokens("gray", "light").background}`);
    // Ink is the color of the text, so hover has its own color and links are underlined.
    expect(css).toContain(`--primary-hover:${COLOR_PALETTES.ink.light.hover}`);
    expect(css).toContain("--link-underline:underline");
    expect(themeConfigCss({ primaryColor: "green" })).not.toContain("--link-underline");
  });

  it("accepts an app's own brand color", () => {
    const css = themeConfigCss({
      primaryColor: {
        light: { primary: "262 60% 45%", foreground: "0 0% 100%" },
        dark: { primary: "262 80% 80%", foreground: "0 0% 0%" },
      },
    });
    expect(
      themeConfigCss({
        primaryColor: {
          light: { primary: "262deg  60% 45%", foreground: "0 0% 100%" },
          dark: { primary: "262, 80%, 80%", foreground: "0 0% 0%" },
        },
      })
    ).toContain("--primary:hsl(262deg  60% 45%)");
    // The numbers of an HSL color, as before 0.12, become a complete color.
    expect(css).toContain("--primary:hsl(262 60% 45%)");
    expect(css).toMatch(/\.dark{[^}]*--primary:hsl\(262 80% 80%\)/);
  });

  it.each(["#ffd400", "#1a7f4b", "#e6007e", "#000", "#ffffff", "#7dd3fc"] as const)(
    "makes %s readable in both modes, on every gray tone",
    (primaryColor) => {
      for (const neutral of NEUTRALS) {
        const css = themeConfigCss({ primaryColor, neutral });
        const colors = [...css.matchAll(/--primary:([^;]+);--primary-foreground:([^;]+);/g)];
        expect(colors).toHaveLength(2);
        (["light", "dark"] as const).forEach((mode, index) => {
          const [, primary, foreground] = colors[index];
          const { background, card, muted } = neutralTokens(neutral, mode);
          for (const other of [foreground, background, card, muted]) {
            expect(contrast(primary, other)).toBeGreaterThanOrEqual(4.5);
          }
        });
      }
    }
  );

  it.each(["#ffd400", "#1a7f4b", "#e6007e", "#1e3a8a", "#ff0000", "#00ffff"] as const)(
    "keeps text readable on backgrounds and a header with %s",
    (primaryColor) => {
      const css = themeConfigCss({ primaryColor, tint: true, header: "brand" });
      const [light, dark, ...headers] = css
        .split("}")
        .map((rule) =>
          Object.fromEntries([...rule.matchAll(/--([\w-]+):([^;]+)/g)].map((m) => [m[1], m[2]]))
        );
      for (const tokens of [light, dark]) {
        for (const surface of [tokens.background, tokens.card, tokens.muted]) {
          for (const name of [
            "foreground",
            "muted-foreground",
            "primary",
            "destructive",
            "warning-text",
            "success",
            "info",
          ]) {
            expect(contrast(tokens[name], surface), name).toBeGreaterThanOrEqual(4.5);
          }
        }
        expect(contrast(tokens["accent-foreground"], tokens.accent)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(tokens.input, tokens.background)).toBeGreaterThanOrEqual(3);
      }
      for (const header of headers.slice(0, 2)) {
        expect(contrast(header.card, hexToHsl(primaryColor))).toBeLessThan(1.2);
        expect(contrast(header.foreground, header.card)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(header["accent-foreground"], header.accent)).toBeGreaterThanOrEqual(4.5);
      }
    }
  );

  it("can have another header and tint in dark mode", () => {
    const css = themeConfigCss({
      primaryColor: { light: "#111111", dark: "#4ade80" },
      tint: { light: "#c9a227", dark: "#a3151c" },
      header: "brand",
    });
    expect(css).toContain(`:root [data-app-header]{--card:${hexToHsl("#111111")}`);
    expect(css).toContain(`.dark [data-app-header]{--card:${hexToHsl("#4ade80")}`);
    expect(css).toMatch(
      new RegExp(`:root\\{--background:${hexToHsl("#c9a227").split(" ")[0].replace("(", "\\(")} `)
    );
    expect(css).toMatch(
      new RegExp(`\\.dark\\{--background:${hexToHsl("#a3151c").split(" ")[0].replace("(", "\\(")} `)
    );
  });

  it("leaves a hex color alone when it is readable already", () => {
    expect(themeConfigCss({ primaryColor: "#1a5c38" })).toContain(
      `--primary:${hexToHsl("#1a5c38")}`
    );
  });

  it("explains a color it cannot read", () => {
    expect(() => themeConfigCss({ primaryColor: "#12345" })).toThrow("Write it as #rrggbb");
  });

  it("sets gray tone, corners and fonts", () => {
    const css = themeConfigCss({
      neutral: "sand",
      radius: "sm",
      controlRadius: "full",
      fontSans: "Inter",
      fontMono: "Fira Code",
    });
    expect(css).toContain(`--background:${neutralTokens("sand", "light").background}`);
    expect(css).toContain("--radius:0.375rem;--radius-control:9999px;--radius-card:0.375rem");
    expect(css).toContain("--font-sans:Inter;--font-heading:Inter;--font-mono:Fira Code");
  });

  it("cannot close the style element", () => {
    expect(themeConfigCss({ fontSans: "</style><script>" })).not.toContain("</style>");
  });
});

describe("ThemeProvider config prop", () => {
  it("renders the config as CSS", () => {
    const config: ThemeConfig = { radius: "lg", primaryColor: "green" };
    // In the server's HTML, so there is no flash of the default brand.
    const html = renderToString(
      <ThemeProvider config={config}>
        <div />
      </ThemeProvider>
    );
    expect(html).toContain(`--radius:${RADIUS_VALUES.lg}`);
    expect(html).toContain(`--primary:${COLOR_PALETTES.green.light.primary}`);
  });
});

describe("ThemeProvider SSR safety", () => {
  it("renderToString does not throw with defaultTheme=system", () => {
    // react-dom/server runs without effects, simulating SSR — verifies the
    // render path (useState init + resolvedTheme useMemo) is free of window access.
    expect(() =>
      renderToString(
        <ThemeProvider defaultTheme="system">
          <span>hello</span>
        </ThemeProvider>
      )
    ).not.toThrow();
  });

  it("resolvedTheme falls back to light when matchMedia is unavailable", () => {
    // Simulate an environment where window exists but matchMedia is absent
    // (older WebViews, embedded runtimes, test setups without media query support).
    const saved = window.matchMedia;
    // @ts-expect-error — intentionally removing matchMedia
    delete window.matchMedia;

    try {
      render(
        <ThemeProvider defaultTheme="system">
          <ThemeConsumer />
        </ThemeProvider>
      );
      expect(screen.getByTestId("resolved").textContent).toBe("light");
    } finally {
      window.matchMedia = saved;
    }
  });
});
