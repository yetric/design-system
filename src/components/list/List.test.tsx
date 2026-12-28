import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { List, ListItem } from "./List";

describe("List", () => {
  it("is a list with dots", () => {
    const { container } = render(
      <List>
        <ListItem>One</ListItem>
        <ListItem>Two</ListItem>
      </List>
    );
    expect(container.querySelector("ul")).not.toBeNull();
    expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toEqual(["One", "Two"]);
  });

  it("is a numbered list with marker decimal", () => {
    const { container } = render(
      <List marker="decimal">
        <ListItem>One</ListItem>
      </List>
    );
    expect(container.querySelector("ol")).not.toBeNull();
    expect(container.querySelector("ul")).toBeNull();
  });

  it("says it is a list when the dots are gone", () => {
    const { container, rerender } = render(<List marker="none" />);
    expect(container.firstElementChild).toHaveAttribute("role", "list");
    rerender(<List icon={<svg />} />);
    expect(container.firstElementChild).toHaveAttribute("role", "list");
    rerender(<List />);
    expect(container.firstElementChild).not.toHaveAttribute("role");
  });

  it("shows the icon before every item, hidden from screen readers", () => {
    render(
      <List icon={<svg data-testid="check" />}>
        <ListItem>One</ListItem>
        <ListItem icon={<svg data-testid="cross" />}>Two</ListItem>
      </List>
    );
    const [one, two] = screen.getAllByRole("listitem");
    expect(within(one).getByTestId("check").parentElement).toHaveAttribute("aria-hidden", "true");
    expect(within(two).getByTestId("cross")).toBeInTheDocument();
    expect(within(two).queryByTestId("check")).not.toBeInTheDocument();
    expect(two).toHaveTextContent("Two");
  });
});
