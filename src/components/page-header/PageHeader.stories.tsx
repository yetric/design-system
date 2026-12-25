import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../button/Button";
import { PageHeader, SectionHeader } from "./PageHeader";

const meta = {
  title: "Components/PageHeader",
  component: PageHeader,
  tags: ["autodocs"],
} satisfies Meta<typeof PageHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: "Orders",
    description: "Everything from the last 30 days",
    actions: <Button>New order</Button>,
  },
};

export const Section: Story = {
  args: { title: "Recent" },
  render: () => <SectionHeader title="Recent" description="A header inside a page" />,
};
