import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NavItem } from "./NavItem";

describe("NavItem", () => {
  it("shows exactly one arrow when it has sub-items", () => {
    render(
      <NavItem label="Team">
        <NavItem label="Members" href="#members" />
      </NavItem>
    );
    expect(screen.getByRole("button", { name: "Team" }).querySelectorAll("svg")).toHaveLength(1);
  });

  it("shows no arrow without sub-items", () => {
    render(<NavItem label="Overview" href="#overview" />);
    expect(screen.getByRole("link", { name: "Overview" }).querySelector("svg")).toBeNull();
  });
});
