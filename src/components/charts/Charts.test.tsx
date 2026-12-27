import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { AreaChart, BarChart, LineChart, PieChart } from ".";
import { curve, type Point } from "./curve";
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

  const lineOf = (key: string) =>
    document.querySelector(`[data-line="${key}"] path:last-child`)!.getAttribute("d")!;
  const shownPoints = () =>
    [...document.querySelectorAll<HTMLElement>("[data-point]")].filter(
      ({ className }) => !className.split(" ").includes("hidden")
    );

  it("LineChart breaks the line where a number is missing, and shows a lone point", () => {
    render(
      <LineChart
        data={[
          { name: "A", value: 0 },
          { name: "B", value: 4 },
          { name: "C", value: null },
          { name: "D", value: 2 },
          { name: "E" },
        ]}
      />
    );
    expect(lineOf("value")).toBe("M0 100L25 0M75 50");
    expect(shownPoints()).toHaveLength(1);
  });

  it("LineChart puts the lowest number at the top with reversed", () => {
    render(
      <LineChart
        reversed
        data={[
          { name: "2024", value: 9 },
          { name: "2025", value: 1 },
        ]}
      />
    );
    expect(document.querySelector("[data-axis]")).toHaveTextContent("13579");
    expect(lineOf("value")).toBe("M0 100L100 0");
  });

  it("LineChart gives points a color and a link", () => {
    render(
      <LineChart
        data={data}
        getColor={({ value }) => (Number(value) > 500 ? "rgb(255, 0, 0)" : undefined)}
        getHref={({ name }) => (name === "Jan" ? "/jan" : undefined)}
      />
    );
    expect(screen.getByRole("link", { name: "Jan, 400" })).toHaveAttribute("href", "/jan");
    expect(shownPoints()).toHaveLength(2);
    expect(shownPoints()[1]).toHaveStyle({ backgroundColor: "rgb(255, 0, 0)" });
  });

  it("AreaChart stacks the series", () => {
    render(
      <AreaChart
        stacked
        data={[
          { name: "A", a: 1, b: 3 },
          { name: "B", a: 2, b: 2 },
        ]}
        series={[{ key: "a" }, { key: "b" }]}
      />
    );
    expect(lineOf("a")).toBe("M0 75L100 50");
    expect(lineOf("b")).toBe("M0 0L100 0");
    const fill = document.querySelector('[data-line="b"] path')!.getAttribute("d");
    expect(fill).toBe("M0 0L100 0L100 50L0 75Z");
  });

  it("LineChart takes empty data and one row", () => {
    const { rerender } = render(<LineChart data={[]} />);
    expect(document.body.innerHTML).not.toMatch(/NaN|Infinity/);
    rerender(<LineChart data={[{ name: "A", value: 3 }]} reversed />);
    expect(document.body.innerHTML).not.toMatch(/NaN|Infinity/);
    expect(shownPoints()).toHaveLength(1);
  });

  const slices = () =>
    [...document.querySelectorAll("[data-slice]")].map((slice) => slice.getAttribute("d"));

  it("PieChart divides the circle, and leaves out what has no size", async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(
      <PieChart
        data={[
          { name: "A", value: 1 },
          { name: "None", value: 0 },
          { name: "Less", value: -5 },
          { name: "B", value: 3 },
        ]}
      />
    );
    // From the top to the right, and from there the rest of the way.
    expect(slices()).toEqual([
      "M50 2.5A47.5 47.5 0 0 1 83.588 16.412A47.5 47.5 0 0 1 97.5 50L50 50Z",
      "M97.5 50A47.5 47.5 0 0 1 16.412 83.588A47.5 47.5 0 0 1 50 2.5L50 50Z",
    ]);
    await user.hover(container.querySelector('[data-slice="B"]')!);
    expect(container.querySelector(".bg-popover")).toHaveTextContent("B3");
    await user.keyboard("{Escape}");
    expect(container.querySelector(".bg-popover")).toBeNull();

    rerender(<PieChart data={[{ name: "All", value: 7 }]} donut />);
    expect(slices()).toHaveLength(1);
    await user.hover(container.querySelector('[data-slice="All"]')!);
    expect(container.querySelector(".bg-popover")).toHaveTextContent("All7");
    rerender(<PieChart data={[{ name: "A", value: 0 }]} />);
    expect(slices()).toHaveLength(0);
    expect(container.querySelector(".bg-popover")).toBeNull();
    expect(document.body.innerHTML).not.toMatch(/NaN|Infinity/);
    rerender(<PieChart data={[]} />);
    expect(document.body.innerHTML).not.toMatch(/NaN|Infinity/);
  });
});

describe("curve", () => {
  it("goes through every point, and never above or below them", () => {
    const points: Point[] = [
      [0, 0],
      [10, 50],
      [20, 50],
      [30, 5],
      [40, 100],
    ];
    const parts = curve(points)
      .split("C")
      .slice(1)
      .map((part) => part.split(" ").map(Number));
    expect(parts.map((part) => part.slice(4))).toEqual(points.slice(1));
    parts.forEach(([, y1, , y2], index) => {
      const [low, high] = [points[index][1], points[index + 1][1]].sort((a, b) => a - b);
      for (const y of [y1, y2]) {
        expect(y).toBeGreaterThanOrEqual(low);
        expect(y).toBeLessThanOrEqual(high);
      }
    });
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
