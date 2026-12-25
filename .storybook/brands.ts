import type { Look } from "../src/lib/brand";

/** Example brands, for the Brand menu in the toolbar and the stories about brands. */
export const brands = {
  Forest: {
    name: "Forest",
    primaryColor: "#1a7f4b",
    neutral: "sage",
    tint: true,
    header: "brand",
    radius: "lg",
  },
  Sunny: {
    name: "Sunny",
    primaryColor: "#ffd400",
    neutral: "sand",
    tint: true,
    header: "brand",
    radius: "xl",
    controlRadius: "full",
  },
  Editorial: {
    name: "Editorial",
    primaryColor: "#a3151c",
    neutral: "sand",
    tint: { light: "#c9a227", dark: "#a3151c" },
    radius: "none",
    fontSans: "Georgia, Charter, serif",
  },
  Terminal: {
    name: "Terminal",
    primaryColor: { light: "#111111", dark: "#4ade80" },
    neutral: "gray",
    header: "brand",
    radius: "none",
    fontSans: '"Atkinson Hyperlegible Mono", ui-monospace, monospace',
  },
} satisfies Record<string, Look>;
