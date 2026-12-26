import type { Meta, StoryObj } from "@storybook/react-vite";
import { RingProgress } from "./RingProgress";

const meta = {
  title: "Components/RingProgress",
  component: RingProgress,
  tags: ["autodocs"],
} satisfies Meta<typeof RingProgress>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { value: 72, children: "72%", "aria-label": "Storage used" },
};

export const Large: Story = {
  args: {
    value: 72,
    size: "xl",
    "aria-label": "Storage used",
    children: (
      <>
        72%
        <span className="text-muted-foreground text-xs font-normal">of 10 GB</span>
      </>
    ),
  },
};

export const Sizes: Story = {
  args: Default.args,
  render: () => (
    <div className="flex items-center gap-4">
      <RingProgress value={20} size="xs" variant="destructive" aria-label="Tests" />
      <RingProgress value={45} size="sm" variant="warning" aria-label="Tests" />
      <RingProgress value={70} size="md" variant="info" aria-label="Tests">
        70%
      </RingProgress>
      <RingProgress value={100} size="lg" variant="success" aria-label="Tests">
        100%
      </RingProgress>
    </div>
  ),
};
