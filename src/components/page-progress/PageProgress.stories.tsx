import type { Meta, StoryObj } from "@storybook/react-vite";
import { AppShell } from "../app-shell/AppShell";
import { PageProgress } from "./PageProgress";

const meta = {
  title: "Components/PageProgress",
  component: PageProgress,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
  args: { isLoading: true },
  render: (args) => (
    <AppShell brand="Orders">
      <PageProgress {...args} />
      The page you were on stays until the next one is ready.
    </AppShell>
  ),
} satisfies Meta<typeof PageProgress>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
