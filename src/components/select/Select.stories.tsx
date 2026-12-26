import type { Meta, StoryObj } from "@storybook/react-vite";

import { Label } from "../label/Label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "./Select";

const meta = {
  title: "Components/Select",
  component: SelectTrigger,
  tags: ["autodocs"],
  argTypes: {
    size: { control: "select", options: ["xs", "sm", "md", "lg", "xl"] },
    radius: { control: "select", options: ["none", "xs", "sm", "md", "lg", "xl", "full"] },
    disabled: { control: "boolean" },
  },
} satisfies Meta<typeof SelectTrigger>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Select>
      <SelectTrigger aria-label="Example" className="w-48">
        <SelectValue placeholder="Pick a fruit" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="apple">Apple</SelectItem>
        <SelectItem value="banana">Banana</SelectItem>
        <SelectItem value="cherry">Cherry</SelectItem>
      </SelectContent>
    </Select>
  ),
};

export const WithLabel: Story = {
  render: () => (
    <div className="flex w-48 flex-col gap-1.5">
      <Label htmlFor="country">Country</Label>
      <Select>
        <SelectTrigger id="country">
          <SelectValue placeholder="Select country" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="se">Sweden</SelectItem>
          <SelectItem value="no">Norway</SelectItem>
          <SelectItem value="dk">Denmark</SelectItem>
          <SelectItem value="fi">Finland</SelectItem>
        </SelectContent>
      </Select>
    </div>
  ),
};

/** An option with the value `""` is the choice for no filter. The handler gets `""`. */
export const AllAsAChoice: Story = {
  render: () => (
    <Select
      label="Team"
      className="w-48"
      options={[
        { value: "", label: "All teams" },
        { value: "design", label: "Design" },
        { value: "support", label: "Support" },
      ]}
    />
  ),
};

export const WithGroups: Story = {
  render: () => (
    <Select>
      <SelectTrigger aria-label="Example" className="w-56">
        <SelectValue placeholder="Select a timezone" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Europe</SelectLabel>
          <SelectItem value="cet">CET — Central European</SelectItem>
          <SelectItem value="eet">EET — Eastern European</SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>Americas</SelectLabel>
          <SelectItem value="est">EST — Eastern</SelectItem>
          <SelectItem value="pst">PST — Pacific</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex w-56 flex-col gap-3">
      {(["xs", "sm", "md", "lg", "xl"] as const).map((s) => (
        <Select key={s}>
          <SelectTrigger aria-label="Example" size={s}>
            <SelectValue placeholder={s} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">Option A</SelectItem>
            <SelectItem value="b">Option B</SelectItem>
          </SelectContent>
        </Select>
      ))}
    </div>
  ),
};

export const Disabled: Story = {
  render: () => (
    <Select disabled>
      <SelectTrigger aria-label="Example" className="w-48">
        <SelectValue placeholder="Not available" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="x">X</SelectItem>
      </SelectContent>
    </Select>
  ),
};

export const WithDisabledItem: Story = {
  render: () => (
    <Select>
      <SelectTrigger aria-label="Example" className="w-48">
        <SelectValue placeholder="Pick a plan" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="free">Free</SelectItem>
        <SelectItem value="pro">Pro</SelectItem>
        <SelectItem value="enterprise" disabled>
          Enterprise (contact us)
        </SelectItem>
      </SelectContent>
    </Select>
  ),
};

export const RadiusVariants: Story = {
  name: "Radius variants",
  render: () => (
    <div className="flex w-56 flex-col gap-3">
      {(["none", "sm", "md", "lg", "xl", "full"] as const).map((r) => (
        <Select key={r}>
          <SelectTrigger aria-label="Example" radius={r}>
            <SelectValue placeholder={`radius: ${r}`} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">Option A</SelectItem>
            <SelectItem value="b">Option B</SelectItem>
          </SelectContent>
        </Select>
      ))}
    </div>
  ),
};
