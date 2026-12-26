import type { Meta, StoryObj } from "@storybook/react-vite";
import { SegmentBar } from "./SegmentBar";

const meta = {
  title: "Components/SegmentBar",
  component: SegmentBar,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: {
    "aria-label": "Orders by channel",
    style: { maxWidth: 480 },
    items: [
      { label: "Website", value: 620 },
      { label: "App", value: 410 },
      { label: "Store", value: 130 },
      { label: "Phone", value: 6 },
    ],
  },
} satisfies Meta<typeof SegmentBar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** With a total, the rest of the bar is what is left. */
export const OfATotal: Story = {
  args: {
    "aria-label": "Storage",
    total: 100,
    formatValue: (value) => `${value} GB`,
    items: [
      { label: "Photos", value: 42 },
      { label: "Documents", value: 12 },
      { label: "Backups", value: 8 },
    ],
  },
};

export const Empty: Story = {
  args: {
    items: [
      { label: "Website", value: 0 },
      { label: "App", value: 0 },
    ],
  },
};
