import type { Meta, StoryObj } from "@storybook/react-vite";
import { YetricProvider } from "../../lib/provider";
import { ThemeToggle } from "./ThemeToggle";

const meta = {
  title: "Components/ThemeToggle",
  component: ThemeToggle,
  tags: ["autodocs"],
} satisfies Meta<typeof ThemeToggle>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <YetricProvider storageKey="storybook-theme-toggle">
      <ThemeToggle />
    </YetricProvider>
  ),
};
