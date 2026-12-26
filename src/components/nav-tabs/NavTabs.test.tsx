import * as React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LinkProvider } from "../../lib/link";
import { NavTab, NavTabs } from "./NavTabs";

const tabs = (
  <NavTabs aria-label="Order">
    <NavTab href="/orders/1">Details</NavTab>
    <NavTab href="/orders/1/history" active>
      History
    </NavTab>
  </NavTabs>
);

describe("NavTabs", () => {
  it("is a named menu of links, and says which page is open", () => {
    render(tabs);
    expect(screen.getByRole("navigation", { name: "Order" })).toBeInTheDocument();
    expect(screen.queryByRole("tab")).toBeNull();
    expect(screen.getByRole("link", { name: "History" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Details" })).not.toHaveAttribute("aria-current");
  });

  it("uses the router of the app", () => {
    const RouterLink = (props: React.ComponentProps<"a">) => <a data-router="" {...props} />;
    render(<LinkProvider component={RouterLink}>{tabs}</LinkProvider>);
    expect(screen.getByRole("link", { name: "Details" })).toHaveAttribute("data-router");
  });
});
