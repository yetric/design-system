import type { Preview, Decorator } from "@storybook/react-vite";
import React, { useEffect } from "react";
import { themeConfigCss } from "../src/lib/theme";
import { brands } from "./brands";
import "./storybook.css";

const ThemeDecorator: Decorator = (Story, context) => {
  const theme = (context.globals?.theme as string) || "light";

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    if (theme === "dark") root.classList.add("dark");
  }, [theme]);

  // Stories about brands bring their own.
  const isOwnBrand = /Brand|LookSwitcher|ThemeProvider/.test(context.title);
  const brand = brands[context.globals?.brand as keyof typeof brands];

  return (
    <>
      {brand && !isOwnBrand && (
        <style dangerouslySetInnerHTML={{ __html: themeConfigCss(brand) }} />
      )}
      <Story />
    </>
  );
};

const preview: Preview = {
  tags: ["autodocs"],
  globalTypes: {
    theme: {
      name: "Theme",
      description: "Component theme",
      defaultValue: "light",
      toolbar: {
        icon: "paintbrush",
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
        showName: true,
        dynamicTitle: true,
      },
    },
    brand: {
      name: "Brand",
      description: "Example brand",
      defaultValue: "Default",
      toolbar: {
        icon: "beaker",
        items: ["Default", ...Object.keys(brands)].map((value) => ({
          value,
          title: `Brand: ${value}`,
        })),
        dynamicTitle: true,
      },
    },
  },
  parameters: {
    // Accessibility problems fail the tests.
    a11y: { test: "error" },
    backgrounds: { disable: true },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
  decorators: [ThemeDecorator],
};

export default preview;
