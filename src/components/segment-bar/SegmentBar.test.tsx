import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SegmentBar } from "./SegmentBar";

const lines = () => screen.getAllByRole("listitem").map((item) => item.textContent);
const bar = (container: HTMLElement) =>
  [...container.querySelector("[role=figure] > [aria-hidden]")!.children] as HTMLElement[];

describe("SegmentBar", () => {
  it("names each part with its number and share", () => {
    render(
      <SegmentBar
        aria-label="Orders"
        items={[
          { label: "Web", value: 750 },
          { label: "Store", value: 250 },
        ]}
      />
    );
    expect(screen.getByRole("figure", { name: "Orders" })).toBeInTheDocument();
    expect(lines()).toEqual(["Web 750 75%", "Store 250 25%"]);
  });

  it("keeps the colors when a part is zero", () => {
    const { container } = render(
      <SegmentBar
        items={[
          { label: "Web", value: 0 },
          { label: "Store", value: 1 },
        ]}
      />
    );
    expect(bar(container)).toHaveLength(1);
    expect(bar(container)[0].style.backgroundColor).toBe("var(--chart-2)");
  });

  it("does not round a small part to nothing", () => {
    render(
      <SegmentBar
        items={[
          { label: "Web", value: 999 },
          { label: "Store", value: 1 },
        ]}
      />
    );
    expect(lines()[1]).toBe("Store 1 <1%");
  });

  it("shows what is left of the total", () => {
    const { container } = render(
      <SegmentBar items={[{ label: "Photos", value: 30 }]} total={100} />
    );
    expect(lines()).toEqual(["Photos 30 30%"]);
    expect(bar(container)).toHaveLength(2);
  });

  it("shows an empty bar when there is nothing", () => {
    const { container } = render(<SegmentBar items={[{ label: "Web", value: 0 }]} />);
    expect(lines()).toEqual(["Web 0 0%"]);
    expect(bar(container)).toHaveLength(1);
  });
});
