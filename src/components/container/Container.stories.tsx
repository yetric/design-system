import type { Meta, StoryObj } from "@storybook/react-vite";
import { Paper } from "../paper/Paper";
import { Container } from "./Container";

const meta = {
  title: "Components/Container",
  component: Container,
  tags: ["autodocs"],
} satisfies Meta<typeof Container>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { size: "sm", children: <Paper>A centered column with side padding</Paper> },
};
