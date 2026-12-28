import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { VisuallyHidden } from "./VisuallyHidden";

describe("VisuallyHidden", () => {
  it("keeps its text for screen readers", () => {
    render(
      <button type="button">
        <svg aria-hidden="true" />
        <VisuallyHidden>Close</VisuallyHidden>
      </button>
    );
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
    expect(screen.getByText("Close")).toHaveClass("sr-only");
    expect(screen.getByText("Close").tagName).toBe("SPAN");
  });

  it("can be another element, with its own class", () => {
    render(
      <VisuallyHidden as="h2" className="mine">
        Results
      </VisuallyHidden>
    );
    expect(screen.getByRole("heading", { level: 2, name: "Results" })).toHaveClass(
      "sr-only",
      "mine"
    );
  });
});
