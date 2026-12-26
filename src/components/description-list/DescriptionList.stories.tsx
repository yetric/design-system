import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "../badge/Badge";
import { DescriptionList } from "./DescriptionList";

const meta = {
  title: "Components/DescriptionList",
  component: DescriptionList,
  tags: ["autodocs"],
} satisfies Meta<typeof DescriptionList>;
export default meta;
type Story = StoryObj<typeof meta>;

const items = [
  { label: "Order", value: "#10482" },
  { label: "Customer", value: "Alice Berg" },
  {
    label: "Status",
    value: (
      <Badge variant="success" appearance="soft">
        Paid
      </Badge>
    ),
  },
  { label: "Delivery", value: "Storgatan 12, 111 22 Stockholm" },
  { label: "Note", value: null },
];

export const Default: Story = { args: { items } };

export const Stacked: Story = { args: { items, layout: "stacked", divided: false } };
