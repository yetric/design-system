import type { Meta, StoryObj } from "@storybook/react-vite";
import { Store } from "lucide-react";
import { expect } from "storybook/test";
import { BarList } from "./BarList";

const items = [
  { label: "Stockholm", value: 48200 },
  { label: "Gothenburg", value: 31750 },
  { label: "Malmö", value: 22400 },
  { label: "Uppsala", value: 9800 },
  { label: "Visby", value: 0 },
];

const meta = {
  title: "Components/BarList",
  component: BarList,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: { "aria-label": "Sales by store", items, style: { maxWidth: 480 } },
} satisfies Meta<typeof BarList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Links: Story = {
  args: {
    items: items.map((item) => ({
      ...item,
      href: `#${item.label}`,
      icon: <Store className="text-muted-foreground size-4" />,
    })),
    formatValue: (value) => `${value.toLocaleString("en")} kr`,
  },
};

export const OnePickedOut: Story = {
  args: {
    color: "hsl(var(--muted-foreground))",
    items: items.map((item) =>
      item.label === "Malmö" ? { ...item, color: "hsl(var(--primary))" } : item
    ),
  },
};

/** Long names are cut, and the bars still start at the same place. */
export const LittleRoom: Story = {
  args: {
    style: { width: 280 },
    items: [
      { label: "The warehouse by the harbour in Helsingborg", value: 48200, href: "#1" },
      { label: "Lund", value: 31750 },
    ],
  },
  play: async ({ canvas }) => {
    const bars = canvas
      .getAllByRole("listitem")
      .map((item) => item.querySelector("[style]")!.getBoundingClientRect());
    await expect(bars[0].left).toBe(bars[1].left);
    await expect(bars[0].width).toBeGreaterThan(60);
  },
};
