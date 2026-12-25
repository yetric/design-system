import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";

import { AppShell } from "../app-shell/AppShell";
import { PageLayout, SidebarTrigger } from "./PageLayout";

function setNarrow(matches: boolean) {
  vi.spyOn(window, "matchMedia").mockImplementation(
    (media) =>
      ({
        matches,
        media,
        addEventListener() {},
        removeEventListener() {},
      }) as unknown as MediaQueryList
  );
}

function Page({ start }: { start?: string }) {
  const [selected, setSelected] = React.useState(start);
  return (
    <PageLayout
      sidebar={<input aria-label="Kind" />}
      sidebarLabel="Filters"
      aside={selected && <a href="#more">More</a>}
      asideLabel={selected}
      onAsideClose={() => setSelected(undefined)}
    >
      <SidebarTrigger />
      <button onClick={() => setSelected("One")}>one</button>
      <button onClick={() => setSelected("Two")}>two</button>
    </PageLayout>
  );
}

describe("PageLayout", () => {
  afterEach(() => vi.restoreAllMocks());

  it("moves focus to the details on wide screens, and back when they close", async () => {
    setNarrow(false);
    render(<Page />);
    await userEvent.click(screen.getByRole("button", { name: "one" }));
    expect(screen.getByRole("complementary", { name: "One" })).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: "two" }));
    expect(screen.getByRole("complementary", { name: "Two" })).toHaveFocus();
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "two" })).toHaveFocus();
  });

  it("leaves focus alone when a page opens with details", () => {
    setNarrow(false);
    render(<Page start="One" />);
    expect(screen.getByRole("complementary", { name: "One" })).toBeInTheDocument();
    expect(document.body).toHaveFocus();
  });

  it("shows the details as a dialog on small screens", async () => {
    setNarrow(true);
    render(<Page />);
    await userEvent.click(screen.getByRole("button", { name: "one" }));
    expect(screen.getByRole("dialog", { name: "One" })).toBeInTheDocument();
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens the sidebar in a drawer", async () => {
    setNarrow(true);
    render(<Page />);
    await userEvent.click(screen.getByRole("button", { name: "Filters" }));
    const drawer = screen.getByRole("dialog", { name: "Filters" });
    expect(within(drawer).getByRole("textbox", { name: "Kind" })).toBeInTheDocument();
  });
});

it("AppShell shows tabs instead of the menu button on phones", () => {
  render(
    <AppShell
      brand="App"
      mobileNav="tabs"
      nav={[{ label: "Start", href: "/", icon: <svg />, active: true, badge: 2 }]}
    >
      Content
    </AppShell>
  );
  expect(screen.queryByRole("button", { name: "Open menu" })).not.toBeInTheDocument();
  const tabs = screen.getAllByRole("navigation", { name: "Main" })[1];
  expect(within(tabs).getByRole("link", { name: "Start 2" })).toHaveAttribute(
    "aria-current",
    "page"
  );
});
