import type { Meta, StoryObj } from "@storybook/react-vite";
import { Sparkline } from "./Sparkline";

const meta = {
  title: "Components/Sparkline",
  component: Sparkline,
  tags: ["autodocs"],
} satisfies Meta<typeof Sparkline>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { data: [12, 14, 13, 18, 17, 22, 26], label: "Rising the last 7 days" },
};

export const Falling: Story = {
  args: { data: [26, 24, 25, 19, 18, 14, 11], variant: "destructive", label: "Falling" },
};
