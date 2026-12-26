import type { Meta, StoryObj } from "@storybook/react-vite";
import { CopyButton } from "./CopyButton";

const meta = {
  title: "Components/CopyButton",
  component: CopyButton,
  tags: ["autodocs"],
} satisfies Meta<typeof CopyButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { value: "https://yetric.com" } };

export const WithText: Story = {
  args: { value: "https://yetric.com", children: "Copy link", variant: "outline" },
};
