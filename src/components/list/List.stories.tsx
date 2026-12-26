import type { Meta, StoryObj } from "@storybook/react-vite";
import { Check } from "lucide-react";
import { List, ListItem } from "./List";

const meta = {
  title: "Components/List",
  component: List,
  tags: ["autodocs"],
} satisfies Meta<typeof List>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    children: (
      <>
        <ListItem>Works without a mouse</ListItem>
        <ListItem>Follows the colors of the brand</ListItem>
        <ListItem>Reads well on a phone</ListItem>
      </>
    ),
  },
};

export const Numbered: Story = { args: { ...Default.args, marker: "decimal" } };

export const WithIcons: Story = { args: { ...Default.args, icon: <Check />, gap: "sm" } };
