import type { Brand } from "@yetric/ui";

/** Everything that makes this app look like itself. See "Custom theme" in the docs of @yetric/ui. */
export const brand: Brand = {
  name: "App name",
  // People choose between these in the header. The first one is the default.
  looks: [
    { name: "Hav", primaryColor: "#0d6ec4", header: "brand" },
    {
      name: "Skog",
      primaryColor: "#1a7f4b",
      neutral: "sage",
      tint: true,
      header: "brand",
      radius: "lg",
    },
    {
      name: "Sol",
      primaryColor: "#ffd400",
      neutral: "sand",
      tint: true,
      header: "brand",
      radius: "xl",
      controlRadius: "full",
    },
    {
      name: "Tidning",
      primaryColor: "#a3151c",
      neutral: "sand",
      tint: { light: "#c9a227", dark: "#a3151c" },
      radius: "none",
      fontSans: "Georgia, Charter, serif",
    },
    {
      name: "Terminal",
      primaryColor: { light: "#111111", dark: "#4ade80" },
      neutral: "gray",
      header: "brand",
      radius: "none",
      fontSans: '"Atkinson Hyperlegible Mono", ui-monospace, monospace',
    },
  ],
};
