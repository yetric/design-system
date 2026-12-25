import { render, screen } from "@testing-library/react";

import { Stack } from "./Stack";

const style = (element: HTMLElement, name: string) => element.style.getPropertyValue(name);

describe("Stack", () => {
  it("is a column with medium gaps by default", () => {
    render(<Stack>content</Stack>);
    const stack = screen.getByText("content");
    expect(stack).toHaveClass("flex", "y-direction", "y-gap");
    expect(style(stack, "--y-direction")).toBe("column");
    expect(style(stack, "--y-gap")).toBe("var(--space-md)");
  });

  it("applies direction, gap, align and justify", () => {
    render(
      <Stack direction="row" gap="xl" align="end" justify="between">
        content
      </Stack>
    );
    const stack = screen.getByText("content");
    expect(style(stack, "--y-direction")).toBe("row");
    expect(style(stack, "--y-gap")).toBe("var(--space-xl)");
    expect(style(stack, "--y-align")).toBe("flex-end");
    expect(style(stack, "--y-justify")).toBe("space-between");
  });

  it("changes direction by screen size", () => {
    render(<Stack direction={{ base: "column", md: "row" }}>content</Stack>);
    const stack = screen.getByText("content");
    expect(stack).toHaveClass("y-direction-r");
    expect(style(stack, "--y-direction-sm")).toBe("column");
    expect(style(stack, "--y-direction-md")).toBe("row");
    expect(style(stack, "--y-direction-xl")).toBe("row");
  });

  it("renders as another element and keeps className, style and other props", () => {
    render(<Stack as="section" className="custom" style={{ color: "red" }} data-testid="stack" />);
    const stack = screen.getByTestId("stack");
    expect(stack.tagName).toBe("SECTION");
    expect(stack).toHaveClass("custom");
    expect(stack.style.color).toBe("red");
  });
});
