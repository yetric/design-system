import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LocaleProvider } from "../../lib/messages";
import { StatCard } from "./StatCard";

describe("StatCard", () => {
  it("pairs the number with its label", () => {
    render(<StatCard label="Orders" value="1,204" note="12 more than yesterday" />);
    expect(screen.getByRole("term")).toHaveTextContent("Orders");
    const [value, note] = screen.getAllByRole("definition");
    expect(value).toHaveTextContent("1,204");
    expect(note).toHaveTextContent("12 more than yesterday");
  });

  it("says in words which way the number went", () => {
    const { rerender } = render(<StatCard label="Orders" value="10" change={12.5} />);
    expect(screen.getByText("Up 12.5 %")).toHaveClass("sr-only");
    rerender(<StatCard label="Orders" value="10" change={-3} />);
    expect(screen.getByText("Down 3 %")).toHaveClass("sr-only");
    rerender(<StatCard label="Orders" value="10" change={0} />);
    expect(screen.getByText("0 %")).not.toHaveClass("sr-only");
  });

  it("colors a change by whether it is good news", () => {
    const tone = () => screen.getByText(/^(Up|Down)/).parentElement!.className;
    const { rerender } = render(<StatCard label="Orders" value="10" change={5} />);
    const good = tone();
    rerender(<StatCard label="Orders" value="10" change={-5} />);
    const bad = tone();
    expect(bad).not.toBe(good);

    rerender(<StatCard label="Complaints" value="10" change={-5} goodDirection="down" />);
    expect(tone()).toBe(good);
    rerender(<StatCard label="Complaints" value="10" change={5} goodDirection="down" />);
    expect(tone()).toBe(bad);

    rerender(<StatCard label="Visits" value="10" change={5} goodDirection="none" />);
    expect(tone()).not.toBe(good);
    expect(tone()).not.toBe(bad);
  });

  it("writes the change as the language does", () => {
    render(
      <LocaleProvider locale="sv">
        <StatCard label="Order" value="10" change={12.5} />
      </LocaleProvider>
    );
    expect(screen.getByText("Upp 12,5 %")).toBeInTheDocument();
  });

  it("hides the number while it loads", () => {
    render(<StatCard label="Orders" value="1,204" change={5} isLoading data-testid="card" />);
    expect(screen.getByTestId("card")).toHaveAttribute("aria-busy", "true");
    expect(screen.queryByText("1,204")).not.toBeInTheDocument();
    expect(screen.queryByText(/Up/)).not.toBeInTheDocument();
    expect(screen.getByRole("term")).toHaveTextContent("Orders");
  });

  it("shows what is beside the number", () => {
    render(<StatCard label="Orders" value="10" aside={<svg data-testid="chart" />} />);
    expect(screen.getByTestId("chart")).toBeInTheDocument();
  });
});
