import type { Look } from "../src/lib/brand";

/** Example brands, for the Brand menu in the toolbar and the stories about brands. */
export const brands = {
  Forest: { name: "Forest", primaryColor: "#1a7f4b", neutral: "sage", radius: "lg" },
  Sunny: {
    name: "Sunny",
    primaryColor: "#ffd400",
    neutral: "sand",
    radius: "sm",
    controlRadius: "full",
  },
  Editorial: {
    name: "Editorial",
    primaryColor: { light: "#111111", dark: "#ffffff" },
    neutral: "gray",
    radius: "none",
    fontHeading: "Georgia, serif",
  },
} satisfies Record<string, Look>;
