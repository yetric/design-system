import { hexToHsl, hsl, makeReadable, toHsl } from "./color";

/** Gray tones for backgrounds, text and borders. Slate is cool, gray is plain and sand is warm. */
export const NEUTRALS = ["slate", "gray", "mauve", "sage", "olive", "sand"] as const;
export type Neutral = (typeof NEUTRALS)[number];

/** Steps 1, 2, 3, 4, 6, 9, 11 and 12 of the Radix color scales (MIT). */
const SCALES: Record<Neutral, Record<"light" | "dark", string[]>> = {
  slate: {
    light: ["#fcfcfd", "#f9f9fb", "#f0f0f3", "#e8e8ec", "#d9d9e0", "#8b8d98", "#60646c", "#1c2024"],
    dark: ["#111113", "#18191b", "#212225", "#272a2d", "#363a3f", "#696e77", "#b0b4ba", "#edeef0"],
  },
  gray: {
    light: ["#fcfcfc", "#f9f9f9", "#f0f0f0", "#e8e8e8", "#d9d9d9", "#8d8d8d", "#646464", "#202020"],
    dark: ["#111111", "#191919", "#222222", "#2a2a2a", "#3a3a3a", "#6e6e6e", "#b4b4b4", "#eeeeee"],
  },
  mauve: {
    light: ["#fdfcfd", "#faf9fb", "#f2eff3", "#eae7ec", "#dbd8e0", "#8e8c99", "#65636d", "#211f26"],
    dark: ["#121113", "#1a191b", "#232225", "#2b292d", "#3c393f", "#6f6d78", "#b5b2bc", "#eeeef0"],
  },
  sage: {
    light: ["#fbfdfc", "#f7f9f8", "#eef1f0", "#e6e9e8", "#d7dad9", "#868e8b", "#5f6563", "#1a211e"],
    dark: ["#101211", "#171918", "#202221", "#272a29", "#373b39", "#63706b", "#adb5b2", "#eceeed"],
  },
  olive: {
    light: ["#fcfdfc", "#f8faf8", "#eff1ef", "#e7e9e7", "#d7dad7", "#898e87", "#60655f", "#1d211c"],
    dark: ["#111210", "#181917", "#212220", "#282a27", "#383a36", "#687066", "#afb5ad", "#eceeec"],
  },
  sand: {
    light: ["#fdfdfc", "#f9f9f8", "#f1f0ef", "#e9e8e6", "#dad9d6", "#8d8d86", "#63635e", "#21201c"],
    dark: ["#111110", "#191918", "#222221", "#2a2a28", "#3b3a37", "#6f6d66", "#b5b3ad", "#eeeeec"],
  },
};

/** The color tokens for a gray tone, in the same roles as in tokens.css. */
export function neutralTokens(neutral: Neutral, mode: "light" | "dark"): Record<string, string> {
  const [s1, s2, s3, s4, border, input, mutedText, text] = SCALES[neutral][mode].map(hexToHsl);
  const isDark = mode === "dark";
  const surface = isDark ? s2 : "oklch(1 0 0)";
  return {
    background: isDark ? s1 : s2,
    foreground: text,
    card: surface,
    "card-foreground": text,
    popover: surface,
    "popover-foreground": text,
    secondary: isDark ? s4 : s3,
    "secondary-foreground": text,
    muted: s3,
    "muted-foreground": mutedText,
    accent: s4,
    "accent-foreground": text,
    border,
    input,
  };
}

/** Lightness and highest saturation of the tinted tokens. */
const TINTED = {
  light: {
    background: [94, 60],
    secondary: [90, 45],
    muted: [90, 45],
    accent: [85, 45],
    border: [78, 35],
  },
  // Dark colors need more saturation than light ones before the eye sees them as a color.
  dark: {
    background: [12, 60],
    card: [16.5, 50],
    popover: [16.5, 50],
    secondary: [23, 42],
    muted: [20, 45],
    accent: [26, 42],
    border: [33, 38],
  },
} as const;

/**
 * The status colors that are also text, the same as in tokens.css. The amber area of a warning has
 * dark text on it and is not text itself, so it is not here.
 */
export const STATUS_COLORS = {
  light: {
    destructive: "oklch(0.55 0.221 22)",
    "warning-text": "oklch(0.52 0.121 59.9)",
    success: "oklch(0.515 0.135 152)",
    info: "oklch(0.5 0.17 262)",
  },
  dark: {
    destructive: "oklch(0.76 0.143 20)",
    "warning-text": "oklch(0.84 0.163 82.1)",
    success: "oklch(0.81 0.2 152)",
    info: "oklch(0.78 0.111 261.9)",
  },
} as const;

/** Colors the backgrounds and borders with a tint, and keeps text and field borders readable on them. */
export function tintedTokens(neutral: Neutral, mode: "light" | "dark", tint: string) {
  const [hue, saturation] = toHsl(tint);
  const tokens = neutralTokens(neutral, mode);
  for (const [name, [lightness, most]] of Object.entries(TINTED[mode])) {
    tokens[name] = hsl(hue, Math.min(saturation, most), lightness);
  }
  const surfaces = [tokens.background, tokens.card, tokens.muted];
  const direction = mode === "light" ? "darker" : "lighter";
  tokens.input = makeReadable(tokens.input, [tokens.background, tokens.card], direction, 3);
  tokens["muted-foreground"] = makeReadable(tokens["muted-foreground"], surfaces, direction);
  for (const [name, color] of Object.entries(STATUS_COLORS[mode])) {
    tokens[name] = makeReadable(color, surfaces, direction);
  }
  return tokens;
}
