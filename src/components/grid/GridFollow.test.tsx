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
    expect(around).toHaveClass("y-container", "y-mt");
    expect(around).not.toHaveClass("y-p");
    expect(value(around, "--y-mt")).toBe("var(--space-xl)");
  });

  it("lets padding per width follow the screen, since only columns and gaps follow the container", () => {
    render(
      <Grid follow="container" p={{ base: "sm", md: "lg" }} cols={{ base: 1, sm: 2 }}>
        Items
      </Grid>
    );
    const grid = screen.getByText("Items");
    expect(grid).toHaveClass("y-p-r", "y-cols-c");
    expect(grid).not.toHaveClass("y-p-c");
  });

  it("gives height to the element around the grid, which the grid fills", () => {
    render(
      <Grid follow="container" height="full" minHeight="10rem">
        Items
      </Grid>
    );
    const grid = screen.getByText("Items");
    expect(grid.parentElement).toHaveClass("y-height", "y-minHeight");
    expect(grid).not.toHaveClass("y-height");
  });

  it.each(["screen", "container"] as const)(
    "keeps a fixed gapX beside a gap per width, following the %s",
    (follow) => {
      render(
        <Grid follow={follow} gap={{ base: "sm", md: "lg" }} gapX="xl">
          Items
        </Grid>
      );
      const grid = screen.getByText("Items");
      const suffix = follow === "container" ? "c" : "r";
      expect(grid).toHaveClass(`y-gap-${suffix}`, `y-gapX-${suffix}`);
      expect(value(grid, "--y-gapX-md")).toBe("var(--space-xl)");
      expect(value(grid, "--y-gapX")).toBe("var(--space-xl)");
    }
  );

  it("gives a width to the element around the grid", () => {
    render(
      <Grid follow="container" width="20rem" grow>
        Items
      </Grid>
    );
    const around = screen.getByText("Items").parentElement!;
    expect(around).toHaveClass("y-container", "y-width", "grow");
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
