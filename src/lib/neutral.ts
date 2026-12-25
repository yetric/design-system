import { hexToHsl } from "./color";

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
  const surface = isDark ? s2 : "0 0% 100%";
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
