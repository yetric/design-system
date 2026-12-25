import type { Meta, StoryObj } from "@storybook/react-vite";
import { Text } from "../text/Text";
import { LinkCard } from "./LinkCard";

const meta = {
  title: "Components/LinkCard",
  component: LinkCard,
  tags: ["autodocs"],
} satisfies Meta<typeof LinkCard>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: { href: "#report", title: "Weekly report", children: <Text color="muted">12 pages</Text> },
};
