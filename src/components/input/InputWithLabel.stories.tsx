import type { Meta, StoryObj } from "@storybook/react-vite";
import { Mail, Search, Lock, Eye } from "lucide-react";

import { Textarea } from "../textarea/Textarea";
import { Input } from "./Input";

const meta = {
  title: "Components/Input/With label",
  component: Input,
  tags: ["autodocs"],
  args: {
    label: "Email address",
    placeholder: "you@example.com",
  },
  argTypes: {
    label: { control: "text" },
    error: { control: "text" },
    required: { control: "boolean" },
    disabled: { control: "boolean" },
    size: { control: "select", options: ["xs", "sm", "md", "lg", "xl"] },
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithHelpText: Story = {
  args: {
    helpText: "We'll never share your email with anyone.",
  },
};

export const Required: Story = {
  args: {
    required: true,
  },
};

export const WithError: Story = {
  args: {
    error: "Enter a valid email address.",
    required: true,
  },
};

export const Disabled: Story = {
  args: {
    disabled: true,
    placeholder: "Not available",
  },
};

export const Types: Story = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-4">
      <Input label="Text" type="text" placeholder="Plain text" />
      <Input label="Email" type="email" placeholder="you@example.com" />
      <Input label="Password" type="password" placeholder="Min 8 characters" />
      <Input label="Search" type="search" placeholder="Search…" />
      <Input label="Number" type="number" placeholder="0" />
    </div>
  ),
};

export const Radius: Story = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-3">
      {(["none", "xs", "sm", "md", "lg", "xl", "full"] as const).map((r) => (
        <Input key={r} label={r} placeholder={r} radius={r} />
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-3">
      {(["xs", "sm", "md", "lg", "xl"] as const).map((s) => (
        <Input key={s} label={s} placeholder={s} size={s} />
      ))}
    </div>
  ),
};

export const SizesWithHelperText: Story = {
  name: "Sizes — label & helper scaling",
  render: () => (
    <div className="flex max-w-sm flex-col gap-4">
      {(["xs", "sm", "md", "lg", "xl"] as const).map((s) => (
        <Input
          key={s}
          size={s}
          label={`Size ${s}`}
          placeholder={`${s} input`}
          helpText={`Helper text scales with the ${s} size`}
        />
      ))}
    </div>
  ),
};

export const SizesWithError: Story = {
  name: "Sizes — error text scaling",
  render: () => (
    <div className="flex max-w-sm flex-col gap-4">
      {(["xs", "sm", "md", "lg", "xl"] as const).map((s) => (
        <Input
          key={s}
          size={s}
          label={`Size ${s}`}
          placeholder={`${s} input`}
          error={`Error message scales with ${s}`}
        />
      ))}
    </div>
  ),
};

export const FullForm: Story = {
  render: () => (
    <div className="flex max-w-sm flex-col gap-4">
      <Input label="Full name" placeholder="Mattias Hising" required />
      <Input
        label="Email"
        type="email"
        placeholder="you@example.com"
        required
        helpText="Used to send your receipt."
      />
      <Input
        label="Password"
        type="password"
        placeholder="Min 8 characters"
        required
        error="Password must be at least 8 characters."
      />
      <Textarea label="Bio" placeholder="Tell us about yourself…" helpText="Max 300 characters." />
    </div>
  ),
};

export const WithIcons: Story = {
  name: "With icons",
  render: () => (
    <div className="flex max-w-sm flex-col gap-4">
      <Input label="Search" leftIcon={<Search />} placeholder="Search…" />
      <Input
        label="Email"
        type="email"
        leftIcon={<Mail />}
        placeholder="you@example.com"
        helpText="We'll never share your email."
      />
      <Input
        label="Password"
        type="password"
        leftIcon={<Lock />}
        rightIcon={<Eye />}
        placeholder="Min 8 characters"
      />
    </div>
  ),
};

export const IconsWithError: Story = {
  name: "Icons — with error",
  render: () => (
    <div className="flex max-w-sm flex-col gap-4">
      <Input
        label="Email"
        type="email"
        leftIcon={<Mail />}
        placeholder="you@example.com"
        error="Enter a valid email address."
        required
      />
    </div>
  ),
};
