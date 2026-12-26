import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen } from "storybook/test";
import { useState } from "react";

import { RichTextEditor } from "./RichTextEditor";

function ControlledEditor() {
  const [value, setValue] = useState(
    "<p>Write release notes, product updates, or long-form content.</p>"
  );

  return <RichTextEditor value={value} onChange={setValue} />;
}

const meta = {
  title: "Components/RichTextEditor",
  component: RichTextEditor,
  tags: ["autodocs"],
} satisfies Meta<typeof RichTextEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <ControlledEditor />,
};

export const Placeholder: Story = {
  args: {
    placeholder: "Compose your message…",
  },
};

export const WithoutToolbar: Story = {
  args: {
    toolbar: false,
    value: "<p>Simple editor without formatting controls.</p>",
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    value: "<p>This content is read-only.</p>",
  },
};

/** Links open in a small form. "yetric.com" is enough, and addresses that run code are refused. */
export const AddLink: Story = {
  args: { value: "<p>See </p>", minHeight: 120 },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole("button", { name: "Link" }));
    const address = await screen.findByLabelText("Web address");
    await userEvent.type(address, "javascript:x{Enter}");
    await expect(await screen.findByRole("alert")).toBeVisible();
    await userEvent.clear(address);
    await userEvent.type(address, "yetric.com{Enter}");
    await expect(await canvas.findByRole("link")).toHaveAttribute("href", "https://yetric.com");
  },
};
