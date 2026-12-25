import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as React from "react";

import { AppShell } from "../app-shell/AppShell";
import { PageLayout, SidebarTrigger } from "./PageLayout";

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
  it("shows the details in a drawer, and gives focus back when it closes", async () => {
    render(<Page />);
    await userEvent.click(screen.getByRole("button", { name: "one" }));
    const drawer = screen.getByRole("dialog", { name: "One" });
    expect(within(drawer).getByRole("link", { name: "More" })).toBeInTheDocument();
    await userEvent.click(within(drawer).getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.getByRole("button", { name: "one" })).toHaveFocus();
  });

  it("can open with details", () => {
    render(<Page start="Two" />);
    expect(screen.getByRole("dialog", { name: "Two" })).toBeInTheDocument();
  });

  it("opens the sidebar in a drawer", async () => {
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
