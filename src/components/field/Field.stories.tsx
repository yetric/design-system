import type { Meta, StoryObj } from "@storybook/react-vite";

import { Field } from "./Field";

const meta = {
  title: "Components/Field",
  component: Field,
  tags: ["autodocs"],
  args: {
    label: "Favorite color",
    helpText: "Used in the menu.",
    children: null,
  },
  argTypes: {
    label: { control: "text" },
    helpText: { control: "text" },
    error: { control: "text" },
    required: { control: "boolean" },
    size: { control: "select", options: ["xs", "sm", "md", "lg", "xl"] },
  },
  render: (args) => (
    <Field {...args}>
      {(control) => <input type="color" className="h-10 w-20" {...control} />}
    </Field>
  ),
} satisfies Meta<typeof Field>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every form control in the library has this inside. Use it for a control of your own. */
export const Default: Story = {};

export const Required: Story = { args: { required: true } };

/** The help text stays next to the error. */
export const WithError: Story = { args: { error: "Pick a darker color." } };

/** For a control made of several parts, the label names the group. */
export const Group: Story = {
  args: { label: "Size", as: "group" },
  render: (args) => (
    <Field {...args}>
      {(control, { labelId }) => (
        <div
          role="group"
          id={control.id}
          aria-labelledby={labelId}
          aria-describedby={control["aria-describedby"]}
          className="flex gap-4"
        >
          <label>
            <input type="checkbox" /> Small
          </label>
          <label>
            <input type="checkbox" /> Large
          </label>
        </div>
      )}
    </Field>
  ),
};
