import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { Slider } from "./Slider";

const meta: Meta<typeof Slider> = {
  title: "Components/Slider",
  component: Slider,
  tags: ["autodocs"],
  decorators: [
    (Story) => (
      <div className="mx-auto w-full max-w-md">
        <Story />
      </div>
    ),
  ],
  argTypes: {
    size: { control: "select", options: ["sm", "md", "lg"] },
    disabled: { control: "boolean" },
    min: { control: "number" },
    max: { control: "number" },
    step: { control: "number" },
  },
};
export default meta;
type Story = StoryObj<typeof Slider>;

export const Default: Story = {
  render: () => (
    <Slider aria-label="Volume" defaultValue={[50]} max={100} step={1} className="w-[300px]" />
  ),
};

export const Range: Story = {
  render: () => (
    <Slider
      thumbLabels={["Lowest price", "Highest price"]}
      defaultValue={[20, 80]}
      max={100}
      step={1}
      className="w-[300px]"
    />
  ),
};

export const WithSteps: Story = {
  render: () => (
    <Slider aria-label="Volume" defaultValue={[3]} max={10} step={1} className="w-[300px]" />
  ),
};

export const Controlled: Story = {
  render: () => {
    const [value, setValue] = React.useState([40]);
    return (
      <div className="w-[300px] space-y-3">
        <Slider aria-label="Volume" value={value} onValueChange={setValue} max={100} />
        <p className="text-muted-foreground text-center text-sm">Value: {value[0]}</p>
      </div>
    );
  },
};

export const Disabled: Story = {
  render: () => <Slider aria-label="Volume" defaultValue={[60]} disabled className="w-[300px]" />,
};

export const Sizes: Story = {
  name: "Size variants",
  render: () => (
    <div className="flex w-[300px] flex-col gap-6">
      <div className="space-y-1">
        <p className="text-muted-foreground text-xs">sm</p>
        <Slider aria-label="Volume" defaultValue={[40]} size="sm" />
      </div>
      <div className="space-y-1">
        <p className="text-muted-foreground text-xs">md (default)</p>
        <Slider aria-label="Volume" defaultValue={[60]} size="md" />
      </div>
      <div className="space-y-1">
        <p className="text-muted-foreground text-xs">lg</p>
        <Slider aria-label="Volume" defaultValue={[80]} size="lg" />
      </div>
    </div>
  ),
};
