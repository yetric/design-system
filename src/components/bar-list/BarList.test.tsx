import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LocaleProvider } from "../../lib/messages";
import { BarList } from "./BarList";

const items = [
  { label: "Malmö", value: 12500, href: "/stores/1" },
  { label: "Lund", value: 6250 },
  { label: "Ystad", value: 0 },
  { label: "Returns", value: -300 },
];
const widths = () =>
  screen
    .getAllByRole("listitem")
    .map((item) => item.querySelector<HTMLElement>("[style]")!.style.width);

describe("BarList", () => {
  it("draws bars by the highest value, and none for zero or less", () => {
    render(<BarList aria-label="Sales" items={items} />);
    expect(screen.getByRole("list", { name: "Sales" })).toBeInTheDocument();
    expect(widths()).toEqual(["100%", "50%", "0%", "0%"]);
  });

  it("draws bars by max, and never past the end", () => {
    render(<BarList items={items} max={10000} />);
    expect(widths()).toEqual(["100%", "62.5%", "0%", "0%"]);
  });

  it("works when every value is zero, or there are none", () => {
    const { rerender } = render(<BarList items={[{ label: "Lund", value: 0 }]} />);
    expect(widths()).toEqual(["0%"]);
    rerender(<BarList items={[]} />);
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });

  it("names a link with its label and value", () => {
    render(<BarList items={items} formatValue={(value) => `${value} kr`} />);
    expect(screen.getByRole("link", { name: "Malmö 12500 kr" })).toHaveAttribute(
      "href",
      "/stores/1"
    );
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });

  it("writes numbers in the language of the app", () => {
    render(
      <LocaleProvider locale="sv">
        <BarList items={items} />
      </LocaleProvider>
    );
    expect(screen.getByText((12500).toLocaleString("sv"), { normalizer: String })).toBeVisible();
  });
});
