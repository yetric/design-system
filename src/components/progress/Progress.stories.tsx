import type { Meta, StoryObj } from "@storybook/react-vite";
import { Progress } from "./Progress";

const meta: Meta<typeof Progress> = {
  title: "Components/Progress",
  component: Progress,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="mx-auto w-full max-w-md">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    value: { control: { type: "range", min: 0, max: 100, step: 1 } },
    size: { control: "select", options: ["xs", "sm", "md", "lg", "xl"] },
    variant: {
      control: "select",
      options: ["default", "success", "warning", "destructive", "info"],
    },
  },
};
export default meta;
type Story = StoryObj<typeof Progress>;

export const Default: Story = {
  render: () => <Progress aria-label="Upload" value={60} className="w-[300px]" />,
};
export const Indeterminate: Story = {
  render: () => <Progress aria-label="Upload" className="w-[300px]" />,
};

export const Variants: Story = {
  render: () => (
    <div className="flex w-[300px] flex-col gap-3">
      {(["default", "success", "warning", "destructive", "info"] as const).map((v) => (
        <div key={v} className="space-y-1">
          <p className="text-muted-foreground text-xs capitalize">{v}</p>
          <Progress aria-label="Upload" value={65} variant={v} />
        </div>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex w-[300px] flex-col gap-3">
      {(["xs", "sm", "md", "lg", "xl"] as const).map((s) => (
        <div key={s} className="space-y-1">
          <p className="text-muted-foreground text-xs">{s}</p>
          <Progress aria-label="Upload" value={70} size={s} />
        </div>
      ))}
    </div>
  ),
};
