import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";

import type { Brand } from "../../lib/brand";
import { YetricProvider } from "../../lib/provider";
import { ThemeScript } from "../../lib/theme-script";
import { AppShell } from "../app-shell/AppShell";
import { LookSwitcher } from "./LookSwitcher";

const brand: Brand = {
  name: "Orders",
  radius: "lg",
  looks: [
    { name: "Forest", primaryColor: "green" },
    { name: "Black & white", neutral: "gray" },
  ],
};
const app = (
  <YetricProvider brand={brand}>
    <AppShell actions={<LookSwitcher />}>Content</AppShell>
  </YetricProvider>
);
const root = document.documentElement;

describe("LookSwitcher", () => {
  beforeEach(() => {
    localStorage.clear();
    delete root.dataset.look;
  });

  it("changes the look, remembers it, and keeps the brand's name", async () => {
    const { unmount } = render(app);
    expect(root.dataset.look).toBe("Forest");
    await userEvent.click(screen.getByRole("button", { name: "Choose look" }));
    expect(screen.getByRole("menuitemradio", { name: "Forest" })).toBeChecked();
    await userEvent.click(screen.getByRole("menuitemradio", { name: "Black & white" }));
    expect(root.dataset.look).toBe("Black & white");
    expect(screen.getByRole("link", { name: "Orders" })).toBeInTheDocument();

    unmount();
    render(app);
    expect(root.dataset.look).toBe("Black & white");
  });

  it("uses the first look when the stored one is gone", () => {
    localStorage.setItem("yetric-ui-look", "Removed");
    render(app);
    expect(root.dataset.look).toBe("Forest");
  });

  it("has every look in the server's HTML, with the brand's own settings", () => {
    const html = renderToString(app);
    expect(html).toMatch(/:root:not\(\[data-look\]\)\{[^}]*--primary:/);
    expect(html).toMatch(/\.dark\[data-look="Forest"\]\{[^}]*--primary:/);
    expect(html).toMatch(/:root\[data-look="Black & white"\]\{--background:[^}]+--radius:0\.75rem/);
  });

  it("is chosen by ThemeScript before the first paint", () => {
    localStorage.setItem("yetric-ui-look", "Black & white");
    const script = renderToString(<ThemeScript />).replace(/^<script>|<\/script>$/g, "");
    window.matchMedia ??= () => ({ matches: false }) as MediaQueryList;
    // oxlint-disable-next-line typescript/no-implied-eval -- runs the script the way a page does
    new Function(script)();
    expect(root.dataset.look).toBe("Black & white");
  });

  it("shows nothing without looks to choose between", () => {
    render(
      <YetricProvider brand={{ name: "Orders" }}>
        <LookSwitcher />
      </YetricProvider>
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
