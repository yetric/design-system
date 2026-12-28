import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Trash2 } from "lucide-react";
import { VisuallyHidden } from "./VisuallyHidden";

const meta = {
  title: "Components/VisuallyHidden",
  component: VisuallyHidden,
  tags: ["autodocs"],
} satisfies Meta<typeof VisuallyHidden>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The button shows only an icon. Screen readers get "Remove the order". */
export const Default: Story = {
  args: { children: "Remove the order" },
  render: (args) => (
    <button type="button" className="focus-ring rounded-control p-2">
      <Trash2 className="size-4" aria-hidden="true" />
      <VisuallyHidden {...args} />
    </button>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("button", { name: "Remove the order" })).toBeInTheDocument();
    await expect(canvas.getByText("Remove the order").getBoundingClientRect().width).toBeLessThan(
      2
    );
  },
};

/** A heading for a part of the page that needs none for the eye. */
export const Heading: Story = {
  args: { as: "h2", children: "Search results" },
  render: (args) => (
    <section>
      <VisuallyHidden {...args} />
      <p className="text-sm">12 orders match.</p>
    </section>
  ),
};
