import type { Meta, StoryObj } from "@storybook/react-vite";
import { Megaphone } from "lucide-react";
import { Banner } from "./Banner";

const meta = {
  title: "Components/Banner",
  component: Banner,
  tags: ["autodocs"],
} satisfies Meta<typeof Banner>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    icon: <Megaphone />,
    children: "Version 2 is here, with a new editor.",
    action: <a href="#news">Read more</a>,
    onDismiss: () => {},
  },
};

export const Variants: Story = {
  args: { children: "" },
  render: () => (
    <div className="space-y-2">
      <Banner variant="neutral" aria-label="Neutral">
        We answer mail again on Monday.
      </Banner>
      <Banner variant="info" aria-label="Info">
        Prices change on 1 May.
      </Banner>
      <Banner variant="success" aria-label="Success">
        Everything works again.
      </Banner>
      <Banner variant="warning" aria-label="Warning">
        Your trial ends in three days.
      </Banner>
      <Banner variant="destructive" aria-label="Destructive">
        Payments are down. We are working on it.
      </Banner>
    </div>
  ),
};
