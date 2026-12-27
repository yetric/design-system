import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { AreaChart, BarChart, LineChart, PieChart } from ".";

const monthlyData = [
  { name: "Jan", value: 400 },
  { name: "Feb", value: 320 },
  { name: "Mar", value: 510 },
  { name: "Apr", value: 470 },
  { name: "May", value: 620 },
  { name: "Jun", value: 580 },
];

const pieData = [
  { name: "Product", value: 48 },
  { name: "Services", value: 32 },
  { name: "Support", value: 20 },
];

const meta: Meta<typeof LineChart> = {
  title: "Components/Charts",
  component: LineChart,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
};

export default meta;
type Story = StoryObj<typeof LineChart>;

export const LineChartStory: Story = {
  render: () => <LineChart data={monthlyData} dataKey="value" className="mx-auto max-w-3xl" />,
};

export const BarChartStory: Story = {
  render: () => <BarChart data={monthlyData} dataKey="value" className="mx-auto max-w-3xl" />,
};

export const AreaChartStory: Story = {
  render: () => <AreaChart data={monthlyData} dataKey="value" className="mx-auto max-w-3xl" />,
};

export const PieChartStory: Story = {
  render: () => <PieChart data={pieData} className="mx-auto max-w-3xl" showLegend />,
};

const channels = [
  { name: "Jan", web: 420, app: 180, store: 90 },
  { name: "Feb", web: 380, app: 240, store: 110 },
  { name: "Mar", web: 510, app: 290, store: 95 },
  { name: "Apr", web: 470, app: 350, store: 120 },
  { name: "May", web: 620, app: 410, store: 130 },
  { name: "Jun", web: 580, app: 520, store: 125 },
];
const series = [
  { key: "web", label: "Website" },
  { key: "app", label: "App" },
  { key: "store", label: "Store" },
];

export const SeveralLines: Story = {
  render: () => (
    <LineChart
      data={channels}
      series={series}
      label="Orders per channel"
      className="mx-auto max-w-3xl"
    />
  ),
};

export const StackedBars: Story = {
  render: () => (
    <BarChart
      data={channels}
      series={series}
      stacked
      label="Orders per channel"
      className="mx-auto max-w-3xl"
    />
  ),
};

export const StackedAreas: Story = {
  render: () => (
    <AreaChart
      data={channels}
      series={series}
      stacked
      label="Orders per channel"
      className="mx-auto max-w-3xl"
    />
  ),
};

export const Donut: Story = {
  render: () => (
    <PieChart data={pieData} donut label="Income" className="mx-auto max-w-sm">
      <span className="text-2xl font-semibold tabular-nums">100</span>
      <span className="text-muted-foreground text-xs">orders</span>
    </PieChart>
  ),
};

export const WithLegend: Story = {
  render: () => (
    <LineChart data={monthlyData} dataKey="value" showLegend className="mx-auto max-w-3xl" />
  ),
};

export const WithoutGrid: Story = {
  render: () => (
    <BarChart data={monthlyData} dataKey="value" showGrid={false} className="mx-auto max-w-3xl" />
  ),
};

export const SmallDecimals: Story = {
  render: () => (
    <LineChart
      data={[0.21, 0.48, 0.9].map((value, index) => ({ name: `Week ${index + 1}`, value }))}
      dataKey="value"
      className="mx-auto max-w-3xl"
    />
  ),
  play: async ({ canvasElement }) => {
    const ticks = await waitFor(() => {
      const found = [...canvasElement.querySelectorAll(".recharts-yAxis-tick-labels text")];
      if (found.length < 3) throw new Error("No axis yet");
      return found;
    });
    const edge = canvasElement.querySelector("svg.recharts-surface")!.getBoundingClientRect().left;
    for (const tick of ticks) {
      await expect(tick.getBoundingClientRect().left).toBeGreaterThanOrEqual(edge);
    }
  },
};

export const GroupedBars: Story = {
  render: () => (
    <BarChart
      data={channels}
      series={series}
      label="Orders per channel"
      className="mx-auto max-w-3xl"
    />
  ),
};

const margins = [3, -1, 0, 2, -4, 1, 5, -2].map((value, index) => ({
  name: `Game ${index + 1}`,
  value,
  id: index + 1,
}));

/** With `getColor` and `getHref`. */
export const ColorAndLinkForEachBar: Story = {
  render: () => (
    <BarChart
      data={margins}
      series={[{ key: "value", label: "Goal difference" }]}
      getColor={({ value }) =>
        Number(value) < 0 ? "hsl(var(--destructive))" : "hsl(var(--success))"
      }
      getHref={({ id }) => `#game-${id}`}
      label="Goal difference per game"
      className="mx-auto max-w-3xl"
    />
  ),
};

export const ManyBars: Story = {
  render: () => (
    <BarChart
      data={Array.from({ length: 90 }, (_, index) => ({
        name: `${(index % 30) + 1}/${Math.floor(index / 30) + 1}`,
        value: Math.round(9000 + 6000 * Math.sin(index / 6)),
      }))}
      formatValue={(value) => `${value.toLocaleString("sv")} kr`}
      label="Sales per day"
      className="mx-auto max-w-3xl"
    />
  ),
  play: async ({ canvasElement }) => {
    const bars = canvasElement.querySelectorAll("[data-bar]");
    await expect(bars).toHaveLength(90);
    await expect(bars[45].getBoundingClientRect().width).toBeGreaterThan(1);
  },
};
