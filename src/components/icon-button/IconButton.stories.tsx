import type { Meta, StoryObj } from "@storybook/react-vite";
import { Pencil } from "lucide-react";
import { Stack } from "../stack/Stack";
import { IconButton } from "./IconButton";

const meta = {
  title: "Components/IconButton",
  component: IconButton,
  tags: ["autodocs"],
} satisfies Meta<typeof IconButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { "aria-label": "Edit", children: <Pencil size={18} aria-hidden="true" /> },
};

export const Variants: Story = {
  args: Default.args,
  render: (args) => (
    <Stack direction="row" gap="sm">
      <IconButton {...args} />
      <IconButton {...args} variant="outline" />
      <IconButton {...args} variant="primary" appearance="soft" />
      <IconButton {...args} variant="primary" isLoading />
    </Stack>
  ),
};
