import type { Meta, StoryObj } from "@storybook/react-vite";
import { LocaleProvider } from "../../lib/messages";
import { FormattedNumber, Time } from "./Time";

const meta = {
  title: "Components/Time",
  component: Time,
  tags: ["autodocs"],
} satisfies Meta<typeof Time>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { value: "2026-03-14T09:26:00Z" } };

export const Relative: Story = {
  args: { value: Date.now() - 5 * 60 * 1000, format: "relative" },
};

const yesterday = Date.now() - 26 * 3600 * 1000;

const Rows = () => (
  <ul className="space-y-1 text-sm">
    <li>
      <Time value="2026-03-14T09:26:00Z" format="long" withTime timeZone="Europe/Stockholm" />
    </li>
    <li>
      <Time value={yesterday} format="relative" />
    </li>
    <li>
      <FormattedNumber value={12900.5} />
    </li>
    <li>
      <FormattedNumber value={12900} currency="SEK" />
    </li>
    <li>
      <FormattedNumber value={0.125} percent />
    </li>
    <li>
      <FormattedNumber value={1290000} compact />
    </li>
  </ul>
);

export const DatesAndNumbers: Story = {
  args: Default.args,
  render: () => (
    <div className="grid gap-8 sm:grid-cols-2">
      <LocaleProvider locale="en">
        <Rows />
      </LocaleProvider>
      <LocaleProvider locale="sv">
        <Rows />
      </LocaleProvider>
    </div>
  ),
};
