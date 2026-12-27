import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { AreaChart, BarChart, LineChart, PieChart } from ".";
import { niceTicks } from "./scale";

const data = [
  { name: "Jan", value: 400 },
  { name: "Feb", value: 320 },
  { name: "Mar", value: 510 },
];

describe("Charts", () => {
  it("LineChart renders without crashing", () => {
    render(<LineChart data={data} dataKey="value" />);
    expect(screen.getByTestId("line-chart")).toBeInTheDocument();
  });

  it("BarChart renders without crashing", () => {
    render(<BarChart data={data} dataKey="value" />);
    expect(screen.getByTestId("bar-chart")).toBeInTheDocument();
  });

  it("AreaChart renders without crashing", () => {
    render(<AreaChart data={data} dataKey="value" />);
    expect(screen.getByTestId("area-chart")).toBeInTheDocument();
  });

  it("PieChart renders without crashing", () => {
    render(<PieChart data={data} />);
    expect(screen.getByTestId("pie-chart")).toBeInTheDocument();
  });

  it("shows the numbers instead of the chart, with the keyboard", async () => {
    const user = userEvent.setup();
    render(<BarChart data={[{ name: "May", value: 1200 }]} label="Sales" />);
    await user.tab();
    expect(screen.getByRole("button", { name: "Show the numbers" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("group", { name: "Sales" })).toHaveTextContent("1,200");
    await user.keyboard("{Enter}");
    expect(screen.queryByRole("group", { name: "Sales" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show the numbers" })).toHaveFocus();
  });

  it("BarChart puts bars above and below zero, with a color for each", () => {
    render(
      <BarChart
        data={[
          { name: "A", value: 4 },
          { name: "B", value: -4 },
          { name: "C", value: 0 },
        ]}
        getColor={({ value }) => (Number(value) < 0 ? "rgb(255, 0, 0)" : undefined)}
        color="rgb(0, 0, 255)"
      />
    );
    const bars = document.querySelectorAll<HTMLElement>("[data-bar]");
    expect(bars).toHaveLength(2);
    expect(bars[0]).toHaveStyle({
      bottom: "50%",
      height: "50%",
      backgroundColor: "rgb(0, 0, 255)",
    });
    expect(bars[1]).toHaveStyle({ bottom: "0%", height: "50%", backgroundColor: "rgb(255, 0, 0)" });
  });

  it("BarChart stacks what is above and below zero each way", () => {
    const row = { name: "A", a: 6, b: 2, c: -8 };
    const series = [{ key: "a" }, { key: "b" }, { key: "c" }];
    render(<BarChart data={[row]} series={series} stacked />);
    const places = [...document.querySelectorAll<HTMLElement>("[data-bar]")].map(({ style }) => [
      parseFloat(style.bottom),
      parseFloat(style.height),
    ]);
    // The axis goes from -10 to 10.
    expect(places).toEqual([
      [50, 30],
      [80, 10],
      [10, 40],
    ]);
  });

  it("BarChart can be a chart of links, also as numbers", async () => {
    const user = userEvent.setup();
    render(
      <BarChart
        data={[
          { name: "May", web: 1200, app: 3 },
          { name: "June", web: 5, app: 6 },
        ]}
        series={[{ key: "web", label: "Web" }, { key: "app" }]}
        getHref={({ name }) => (name === "May" ? "/may" : undefined)}
      />
    );
    const link = screen.getByRole("link", { name: "May, Web 1,200, app 3" });
    expect(link).toHaveAttribute("href", "/may");
    expect(screen.getAllByRole("link")).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "Show the numbers" }));
    expect(screen.getByRole("link", { name: "May" })).toHaveAttribute("href", "/may");
  });

  it("BarChart shows the numbers of the bars under the pointer, until Escape", async () => {
    const user = userEvent.setup();
    const { container } = render(<BarChart data={data} formatValue={(value) => `${value} kr`} />);
    const tooltip = () => container.querySelector(".bg-popover");
    const slot = document.querySelectorAll("[data-bar]")[1].parentElement!;
    await user.hover(slot);
    expect(tooltip()).toHaveTextContent("Febvalue320 kr");
    await user.keyboard("{Escape}");
    expect(tooltip()).toBeNull();
  });

  it("BarChart takes empty and broken data", () => {
    const { rerender } = render(<BarChart data={[]} />);
    rerender(
      <BarChart data={[{ name: "A" }, { name: "B", value: NaN }, { name: "C", value: 0 }]} />
    );
    expect(document.querySelectorAll("[data-bar]")).toHaveLength(0);
  });
});

describe("niceTicks", () => {
  it.each([
    [
      [0, 620],
      [0, 200, 400, 600, 800],
    ],
    [
      [0, 100],
      [0, 25, 50, 75, 100],
    ],
    [
      [-4, 5],
      [-5, 0, 5],
    ],
    [
      [0, 0.9],
      [0, 0.25, 0.5, 0.75, 1],
    ],
    [
      [0, 0],
      [0, 0.25, 0.5, 0.75, 1],
    ],
    [
      [0, 1_234_567],
      [0, 500_000, 1_000_000, 1_500_000],
    ],
  ])("covers %j", ([min, max], ticks) => {
    expect(niceTicks(min, max)).toEqual(ticks);
  });

  it("keeps to whole numbers when all values are", () => {
    expect(niceTicks(0, 2, 4, true)).toEqual([0, 1, 2]);
  });
});
