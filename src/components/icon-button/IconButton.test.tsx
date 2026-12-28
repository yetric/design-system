import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { IconButton } from "./IconButton";

describe("IconButton", () => {
  it("is named by its label, and can be clicked", async () => {
    const onClick = vi.fn();
    render(
      <IconButton aria-label="Add" onClick={onClick}>
        <svg data-testid="icon" />
      </IconButton>
    );
    await userEvent.click(screen.getByRole("button", { name: "Add" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("icon")).toBeInTheDocument();
  });

  it("is square in every size", () => {
    render(
      <>
        <IconButton aria-label="Small" size="sm" />
        <IconButton aria-label="Large" size="lg" />
      </>
    );
    const classes = (name: string) => screen.getByRole("button", { name }).className;
    for (const name of ["Small", "Large"]) {
      const [, height] = /(?:^| )h-(\d+)/.exec(classes(name)) ?? [];
      expect(height).toBeDefined();
      expect(classes(name)).toMatch(new RegExp(`(?:^| )w-${height}(?: |$)`));
    }
    expect(classes("Small")).not.toBe(classes("Large"));
  });

  it("shows a spinner in place of the icon while loading, and cannot be clicked", async () => {
    const onClick = vi.fn();
    render(
      <IconButton aria-label="Save" isLoading onClick={onClick}>
        <svg data-testid="icon" />
      </IconButton>
    );
    const button = screen.getByRole("button", { name: /Save/ });
    expect(screen.queryByTestId("icon")).not.toBeInTheDocument();
    expect(button).toHaveTextContent("Loading");
    await userEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("cannot be clicked when disabled", () => {
    render(<IconButton aria-label="Add" disabled />);
    expect(screen.getByRole("button", { name: "Add" })).toBeDisabled();
  });
});
