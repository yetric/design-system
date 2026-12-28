import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RingProgress } from "./RingProgress";

describe("RingProgress", () => {
  it("tells how far it has come", () => {
    render(<RingProgress value={72.4} aria-label="Storage used" />);
    const ring = screen.getByRole("progressbar", { name: "Storage used" });
    expect(ring).toHaveAttribute("aria-valuenow", "72");
    expect(ring).toHaveAttribute("aria-valuemin", "0");
    expect(ring).toHaveAttribute("aria-valuemax", "100");
  });

  it.each([
    [-20, "0"],
    [140, "100"],
  ])("keeps %s between 0 and 100", (value, shown) => {
    render(<RingProgress value={value} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", shown);
  });

  it("has a name when none is given, and leaves it out when a label names it", () => {
    render(
      <>
        <RingProgress value={10} />
        <span id="label">Uploaded</span>
        <RingProgress value={20} aria-labelledby="label" />
      </>
    );
    expect(screen.getByRole("progressbar", { name: "Progress" })).toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Uploaded" })).not.toHaveAttribute("aria-label");
  });

  it("draws no arc at zero, and a longer one for more", () => {
    const { container, rerender } = render(<RingProgress value={0} />);
    expect(container.querySelectorAll("circle")).toHaveLength(1);

    const offset = () =>
      Number(container.querySelectorAll("circle")[1].getAttribute("stroke-dashoffset"));
    rerender(<RingProgress value={25} />);
    const quarter = offset();
    rerender(<RingProgress value={75} />);
    expect(offset()).toBeLessThan(quarter);
    rerender(<RingProgress value={100} />);
    expect(offset()).toBe(0);
  });

  it("shows what is in the middle", () => {
    render(<RingProgress value={72}>72 %</RingProgress>);
    expect(screen.getByText("72 %")).toBeInTheDocument();
  });
});
