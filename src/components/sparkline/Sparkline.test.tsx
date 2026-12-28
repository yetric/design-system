import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Sparkline } from "./Sparkline";

const line = (container: HTMLElement) => container.querySelectorAll("path")[1]?.getAttribute("d");

describe("Sparkline", () => {
  it("is a picture with a name when it has a label", () => {
    render(<Sparkline data={[1, 3, 2]} label="Rising the last 3 days" />);
    expect(screen.getByRole("img", { name: "Rising the last 3 days" })).toBeInTheDocument();
  });

  it("is hidden from screen readers without a label", () => {
    const { container } = render(<Sparkline data={[1, 3, 2]} />);
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
  });

  it("goes from left to right, with the highest number at the top", () => {
    const { container } = render(<Sparkline data={[0, 10, 5]} />);
    expect(line(container)).toBe("M0 92 L50 8 L100 50");
  });

  it("draws a level line for numbers that are all the same", () => {
    const { container } = render(<Sparkline data={[4, 4, 4]} />);
    expect(line(container)).toBe("M0 92 L50 92 L100 92");
  });

  it.each([[[]], [[5]]])("draws nothing for %j, and does not fail", (data) => {
    const { container } = render(<Sparkline data={data} />);
    expect(container.querySelector("svg")).toBeNull();
  });

  it("has a fill of its own for each line", () => {
    const { container } = render(
      <>
        <Sparkline data={[1, 2]} />
        <Sparkline data={[2, 1]} />
      </>
    );
    const ids = [...container.querySelectorAll("linearGradient")].map((fill) => fill.id);
    expect(new Set(ids).size).toBe(2);
  });
});
