import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { ThemeProvider } from "../../lib/theme";
import { ThemeToggle } from "./ThemeToggle";

const isDark = () => document.documentElement.classList.contains("dark");

describe("ThemeToggle", () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove("dark", "light");
  });

  it("switches to dark mode and back", async () => {
    render(
      <ThemeProvider defaultTheme="light">
        <ThemeToggle />
      </ThemeProvider>
    );
    const button = screen.getByRole("button", { name: "Switch between light and dark mode" });
    expect(isDark()).toBe(false);
    await userEvent.click(button);
    expect(isDark()).toBe(true);
    await userEvent.click(button);
    expect(isDark()).toBe(false);
  });

  it("starts from the mode the app is in", async () => {
    render(
      <ThemeProvider defaultTheme="dark">
        <ThemeToggle aria-label="Dark mode" />
      </ThemeProvider>
    );
    expect(isDark()).toBe(true);
    await userEvent.click(screen.getByRole("button", { name: "Dark mode" }));
    expect(isDark()).toBe(false);
  });
});
