import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { Avatar } from "../avatar/Avatar";
import { Combobox } from "./Combobox";

const meta = {
  title: "Components/Combobox",
  component: Combobox,
  tags: ["autodocs"],
} satisfies Meta<typeof Combobox>;
export default meta;
type Story = StoryObj<typeof meta>;

const options = [
  { value: "se", label: "Sweden" },
  { value: "no", label: "Norway" },
  { value: "dk", label: "Denmark" },
  { value: "fi", label: "Finland" },
  { value: "is", label: "Iceland" },
  { value: "de", label: "Germany" },
  { value: "fr", label: "France" },
  { value: "es", label: "Spain" },
  { value: "gl", label: "Greenland", disabled: true },
];
const inColumn: Story["decorators"] = (Story) => (
  <div className="mx-auto min-h-80 w-full max-w-sm">
    <Story />
  </div>
);

export const Default: Story = {
  args: { label: "Country", options, defaultValue: "se", clearable: true },
  decorators: inColumn,
};

export const Open: Story = {
  args: { label: "Country", options, helpText: "Where the parcel is sent." },
  decorators: inColumn,
  play: async ({ canvas, userEvent }) => {
    const field = canvas.getByRole("combobox");
    await userEvent.click(field);
    await userEvent.type(field, "land");
    await expect(canvas.getAllByRole("option")).toHaveLength(3);
  },
};

const many = Array.from({ length: 1000 }, (_, index) => ({
  value: String(index),
  label: `Customer ${index + 1}`,
}));

/** A thousand options. The list is drawn a part at a time, so it still opens at once. */
export const ManyOptions: Story = {
  args: { label: "Customer", options: many },
  decorators: inColumn,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("combobox"));
    await expect(canvas.getAllByRole("option")).toHaveLength(100);
    // More are drawn when the end comes near.
    const list = canvas.getByRole("listbox");
    list.scrollTop = list.scrollHeight;
    await waitFor(() => expect(canvas.getAllByRole("option").length).toBeGreaterThan(100));
  },
};

export const People: Story = {
  args: {
    label: "Responsible",
    options: ["Alice Berg", "Bo Dahl", "Carin Ek"].map((name) => ({
      value: name,
      label: name,
      description: `${name.split(" ")[0].toLowerCase()}@example.com`,
      icon: <Avatar size="xs" alt={name} />,
    })),
  },
  decorators: inColumn,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("combobox"));
  },
};

export const WithError: Story = {
  args: { label: "Country", options, error: "Choose a country.", required: true },
  decorators: inColumn,
};
