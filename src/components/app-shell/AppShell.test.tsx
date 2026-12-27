import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";
import { renderToString } from "react-dom/server";

import { YetricProvider } from "../../lib/provider";
import { ThemeScript } from "../../lib/theme-script";
import { Anchor } from "../anchor/Anchor";
import { BreadcrumbLink } from "../breadcrumb/Breadcrumb";
import { Button } from "../button/Button";
import { ErrorBoundary } from "../error-state/ErrorState";
import { LinkCard } from "../link-card/LinkCard";
import { Select } from "../select/Select";
import { ThemeToggle } from "../theme-toggle/ThemeToggle";
import { AppShell } from "./AppShell";

const RouterLink = ({
  ref,
  ...props
}: React.ComponentProps<"a"> & { ref?: React.Ref<HTMLAnchorElement> }) => (
  <a ref={ref} data-router="" {...props} />
);
RouterLink.displayName = "RouterLink";

const nav = [
  { label: "Start", href: "/", active: true },
  { label: "Arkiv", href: "/arkiv" },
];

describe("AppShell with YetricProvider", () => {
  it("has a skip link, a menu, one main area and Swedish texts", async () => {
    render(
      <YetricProvider locale="sv" link={RouterLink}>
        <AppShell brand="Domäner" nav={nav} actions={<ThemeToggle />}>
          Innehåll
        </AppShell>
      </YetricProvider>
    );
    expect(screen.getByRole("link", { name: "Hoppa till innehållet" })).toHaveAttribute(
      "href",
      "#main"
    );
    expect(screen.getByRole("main")).toHaveTextContent("Innehåll");
    const menu = screen.getByRole("navigation", { name: "Huvudmeny" });
    expect(within(menu).getByRole("link", { name: "Start" })).toHaveAttribute(
      "aria-current",
      "page"
    );
    expect(within(menu).getByRole("link", { name: "Arkiv" })).toHaveAttribute("data-router");

    await userEvent.click(screen.getByRole("button", { name: "Öppna menyn" }));
    const drawer = screen.getByRole("dialog", { name: "Domäner" });
    expect(within(drawer).getByRole("button", { name: "Stäng" })).toBeInTheDocument();
    await userEvent.click(within(drawer).getByRole("link", { name: "Arkiv" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("shows the logo or name of the app's brand", () => {
    const { rerender } = render(
      <YetricProvider brand={{ name: "Orders" }}>
        <AppShell>Content</AppShell>
      </YetricProvider>
    );
    expect(screen.getByRole("link", { name: "Orders" })).toHaveAttribute("href", "/");
    rerender(
      <YetricProvider brand={{ name: "Orders", logo: <img src="/logo.svg" alt="Orders AB" /> }}>
        <AppShell>Content</AppShell>
      </YetricProvider>
    );
    expect(screen.getByRole("link", { name: "Orders AB" })).toBeInTheDocument();
  });

  it("switches theme", async () => {
    render(
      <YetricProvider defaultTheme="light">
        <ThemeToggle />
      </YetricProvider>
    );
    await userEvent.click(screen.getByRole("button", { name: /light and dark/ }));
    expect(document.documentElement).toHaveClass("dark");
    await userEvent.click(screen.getByRole("button", { name: /light and dark/ }));
    expect(document.documentElement).not.toHaveClass("dark");
  });
});

describe("links", () => {
  it("uses the router inside the app and a plain link outside it", () => {
    render(
      <YetricProvider link={RouterLink}>
        <Anchor href="/a">inside</Anchor>
        <Anchor href="https://example.com" external>
          outside
        </Anchor>
        <Anchor href="//example.com">protocol</Anchor>
        <LinkCard href="/card" title="Card" />
      </YetricProvider>
    );
    expect(screen.getByRole("link", { name: "inside" })).toHaveAttribute("data-router");
    expect(screen.getByRole("link", { name: "outside" })).not.toHaveAttribute("data-router");
    expect(screen.getByRole("link", { name: "protocol" })).not.toHaveAttribute("data-router");
    expect(screen.getByRole("link", { name: "Card" })).toHaveAttribute("data-router");
  });

  it("supports asChild on breadcrumbs, and on buttons with icons", () => {
    render(
      <>
        <BreadcrumbLink asChild>
          <a href="/x">Crumb</a>
        </BreadcrumbLink>
        <Button asChild leftIcon={<svg data-testid="icon" />}>
          <a href="/y">Go</a>
        </Button>
      </>
    );
    expect(screen.getByRole("link", { name: "Crumb" }).querySelector("a")).toBeNull();
    expect(screen.getByRole("link", { name: "Go" })).toContainElement(screen.getByTestId("icon"));
  });
});

describe("app basics", () => {
  it("does not submit a form from a plain Button", async () => {
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button>Other</Button>
        <Button type="submit">Save</Button>
      </form>
    );
    await userEvent.click(screen.getByRole("button", { name: "Other" }));
    expect(onSubmit).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("renders a labelled Select from options", () => {
    render(
      <Select
        label="Tier"
        helpText="Best first"
        value="a"
        onValueChange={() => {}}
        options={[{ value: "a", label: "Tier A" }]}
      />
    );
    const select = screen.getByRole("combobox", { name: "Tier" });
    expect(select).toHaveTextContent("Tier A");
    expect(select).toHaveAccessibleDescription("Best first");
  });

  it("recovers from an error with Try again", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    let broken = true;
    const Part = () => {
      if (broken) throw new Error("boom");
      return <p>fine</p>;
    };
    render(
      <ErrorBoundary>
        <Part />
      </ErrorBoundary>
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong");
    broken = false;
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(screen.getByText("fine")).toBeInTheDocument();
    log.mockRestore();
  });

  it("keeps ThemeScript values from closing the script", () => {
    expect(renderToString(<ThemeScript storageKey="</script>" />)).not.toMatch(/<\/script>.+/);
  });

  it("moves focus to the content after following a link in the menu", async () => {
    const user = userEvent.setup();
    render(
      <AppShell brand="App" nav={[{ label: "Orders", href: "#orders" }]}>
        Content
      </AppShell>
    );
    const button = screen.getByRole("button", { name: "Open menu" });
    await user.click(button);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(button).toHaveFocus());
    await user.keyboard("{Enter}");
    await user.click(within(screen.getByRole("dialog")).getByRole("link", { name: "Orders" }));
    await waitFor(() => expect(screen.getByRole("main")).toHaveFocus());
  });
});
