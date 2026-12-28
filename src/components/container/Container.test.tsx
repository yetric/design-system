import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Container } from "./Container";

const maxWidth = (element: HTMLElement) => element.style.getPropertyValue("--y-maxWidth");

describe("Container", () => {
  it("is centered and 1280 px at most", () => {
    render(<Container>Page</Container>);
    const container = screen.getByText("Page");
    expect(maxWidth(container)).toBe("80rem");
    expect(container.style.getPropertyValue("--y-mx")).toBe("auto");
  });

  it("has a width for each size", () => {
    render(
      <>
        <Container size="sm">Small</Container>
        <Container size="md">Medium</Container>
        <Container size="full">Full</Container>
      </>
    );
    expect(maxWidth(screen.getByText("Small"))).toBe("48rem");
    expect(maxWidth(screen.getByText("Medium"))).toBe("64rem");
    expect(maxWidth(screen.getByText("Full"))).not.toBe("80rem");
  });

  it("can be another element, and keeps its own class", () => {
    render(
      <Container as="main" className="mine">
        Page
      </Container>
    );
    expect(screen.getByRole("main")).toHaveClass("mine");
  });
});
