import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Grid } from "./Grid";

const value = (element: HTMLElement, name: string) => element.style.getPropertyValue(name);

describe("Grid", () => {
  it("has one column and 16 px between items when nothing is said", () => {
    render(<Grid>Items</Grid>);
    const grid = screen.getByText("Items");
    expect(grid).toHaveClass("grid");
    expect(value(grid, "--y-cols")).toBe("repeat(1, minmax(0, 1fr))");
    expect(value(grid, "--y-gap")).toBe("var(--space-md)");
  });

  it("takes columns for each screen width", () => {
    render(<Grid cols={{ base: 1, md: 2, lg: 4 }}>Items</Grid>);
    const grid = screen.getByText("Items");
    expect(value(grid, "--y-cols")).toBe("repeat(1, minmax(0, 1fr))");
    expect(value(grid, "--y-cols-sm")).toBe("repeat(1, minmax(0, 1fr))");
    expect(value(grid, "--y-cols-md")).toBe("repeat(2, minmax(0, 1fr))");
    expect(value(grid, "--y-cols-xl")).toBe("repeat(4, minmax(0, 1fr))");
  });

  it("fits as many columns as there is room for with minItemWidth", () => {
    render(
      <Grid minItemWidth="16rem" cols={3}>
        Items
      </Grid>
    );
    expect(value(screen.getByText("Items"), "--y-cols")).toBe(
      "repeat(auto-fill, minmax(min(16rem, 100%), 1fr))"
    );
  });

  it("takes gaps, alignment, another element and its own style", () => {
    render(
      <Grid as="ul" gap="lg" gapX="xs" align="center" justify="end" style={{ color: "red" }}>
        <li>Item</li>
      </Grid>
    );
    const grid = screen.getByRole("list");
    expect(value(grid, "--y-gap")).toBe("var(--space-lg)");
    expect(value(grid, "--y-gapX")).toBe("var(--space-xs)");
    expect(grid).toHaveStyle({
      alignItems: "center",
      justifyItems: "end",
      color: "rgb(255, 0, 0)",
    });
  });
});
