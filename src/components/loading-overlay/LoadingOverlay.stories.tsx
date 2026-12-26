import type { Meta, StoryObj } from "@storybook/react-vite";
import { DescriptionList } from "../description-list/DescriptionList";
import { LoadingOverlay } from "./LoadingOverlay";

const meta = {
  title: "Components/LoadingOverlay",
  component: LoadingOverlay,
  tags: ["autodocs"],
} satisfies Meta<typeof LoadingOverlay>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    isLoading: true,
    label: "Updating",
    children: (
      <DescriptionList
        items={[
          { label: "Visitors", value: "1,204" },
          { label: "Orders", value: "86" },
          { label: "Refunds", value: "2" },
        ]}
      />
    ),
  },
};
