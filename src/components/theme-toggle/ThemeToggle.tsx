"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useMessages } from "../../lib/messages";
import { useTheme } from "../../lib/theme";
import { IconButton, type IconButtonProps } from "../icon-button/IconButton";

export type ThemeToggleProps = Omit<IconButtonProps, "aria-label" | "children"> & {
  "aria-label"?: string;
};

/** Switches between light and dark mode. Needs a ThemeProvider. */
function ThemeToggle({ "aria-label": ariaLabel, ...props }: ThemeToggleProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const messages = useMessages();
  return (
    <IconButton
      aria-label={ariaLabel ?? messages.toggleTheme}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      {...props}
    >
      {/* CSS picks the icon, so the server's HTML is right in both modes. */}
      <Moon className="dark:hidden" aria-hidden="true" />
      <Sun className="hidden dark:block" aria-hidden="true" />
    </IconButton>
  );
}

export { ThemeToggle };
