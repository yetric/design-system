import type { Meta, StoryObj } from "@storybook/react-vite";
import { AvatarGroup } from "./AvatarGroup";

const meta = {
  title: "Components/AvatarGroup",
  component: AvatarGroup,
  tags: ["autodocs"],
} satisfies Meta<typeof AvatarGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

const people = [
  { alt: "Alice Berg" },
  { alt: "Bo Dahl" },
  { alt: "Carin Ek" },
  { alt: "David Falk" },
  { alt: "Eva Gren" },
  { alt: "Filip Holm" },
];

export const Default: Story = { args: { people, "aria-label": "Members" } };

export const Large: Story = {
  args: { people, size: "lg", max: 3, "aria-label": "Members" },
};

/** A count with two digits is shown whole. */
export const Many: Story = {
  args: { people: [...people, ...people, ...people], max: 3, "aria-label": "Members" },
};
