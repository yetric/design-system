import type { Meta, StoryObj } from "@storybook/react-vite";
import { PasswordInput } from "./PasswordInput";

const meta = {
  title: "Components/PasswordInput",
  component: PasswordInput,
  tags: ["autodocs"],
} satisfies Meta<typeof PasswordInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { label: "Password" } };

export const NewPassword: Story = {
  args: {
    label: "New password",
    autoComplete: "new-password",
    helpText: "At least 12 characters",
    error: "That password is too short.",
    defaultValue: "secret",
  },
};
