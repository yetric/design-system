import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Grid } from "./Grid";

const value = (element: HTMLElement, name: string) => element.style.getPropertyValue(name);

// What the browser does with it is checked in the story FollowContainer.
describe("Grid follow", () => {
  it("measures the container when asked, with an element around the grid", () => {
    render(
      <Grid follow="container" cols={{ base: 1, md: 3 }} gap="lg" mt="xl" p="sm" className="mine">
        Items
      </Grid>
    );
    const grid = screen.getByText("Items");
    expect(grid).toHaveClass("grid", "mine", "y-cols-c", "y-gap", "y-p");
    expect(grid).not.toHaveClass("y-cols-r");
    expect(value(grid, "--y-cols-md")).toBe("repeat(3, minmax(0, 1fr))");

    const around = grid.parentElement!;
    expect(around).toHaveClass("y-container", "w-full", "y-mt");
    expect(around).not.toHaveClass("y-p");
    expect(value(around, "--y-mt")).toBe("var(--space-xl)");
  });

  it("gives a width to the element around the grid", () => {
    render(
      <Grid follow="container" width="20rem" grow>
        Items
      </Grid>
    );
    const around = screen.getByText("Items").parentElement!;
    expect(around).toHaveClass("y-width", "grow");
    expect(around).not.toHaveClass("w-full");
  });

  it("keeps ref, element and attributes on the grid", () => {
    let element: HTMLElement | null = null;
    render(
      <Grid follow="container" as="ul" aria-label="Orders" ref={(node) => void (element = node)}>
        <li>Item</li>
      </Grid>
    );
    expect(screen.getByRole("list", { name: "Orders" })).toBe(element);
  });

  it("adds no element when it follows the screen", () => {
    const { container } = render(<Grid cols={{ base: 1, md: 3 }}>Items</Grid>);
    expect(container.firstElementChild).toBe(screen.getByText("Items"));
    expect(screen.getByText("Items")).toHaveClass("y-cols-r");
  });
});
