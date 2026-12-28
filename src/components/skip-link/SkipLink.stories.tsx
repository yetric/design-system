import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { SkipLink } from "./SkipLink";

const meta = {
  title: "Components/SkipLink",
  component: SkipLink,
  tags: ["autodocs"],
  render: (args) => (
    <div className="space-y-4">
      <SkipLink {...args} />
      <nav aria-label="Menu" className="flex gap-4 text-sm">
        <a href="#orders">Orders</a>
        <a href="#customers">Customers</a>
      </nav>
      <main id="main" tabIndex={-1} className="text-sm">
        Press Tab in this frame to see the link.
      </main>
    </div>
  ),
} satisfies Meta<typeof SkipLink>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Hidden until it has focus. It is the first stop for the Tab key. */
export const Default: Story = {
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole("link", { name: "Skip to content" });
    await userEvent.tab();
    await expect(link).toHaveFocus();
    // Seen, and no longer one pixel large.
    await expect(link.getBoundingClientRect().height).toBeGreaterThan(20);
  },
};

export const OwnText: Story = { args: { href: "#main", children: "Skip the menu" } };
