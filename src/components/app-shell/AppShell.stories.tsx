import type { Meta, StoryObj } from "@storybook/react-vite";
import { PageHeader } from "../page-header/PageHeader";
import { AppShell } from "./AppShell";

const meta = {
  title: "Components/AppShell",
  component: AppShell,
  tags: ["autodocs"],
} satisfies Meta<typeof AppShell>;
export default meta;
type Story = StoryObj<typeof meta>;

const nav = [
  { label: "Start", href: "#start", active: true },
  { label: "Orders", href: "#orders", badge: 3 },
];

export const TopMenu: Story = {
  parameters: { layout: "fullscreen" },
  args: { brand: "Example", nav, footer: "Footer", children: <PageHeader title="Start" /> },
};

export const SideMenu: Story = {
  parameters: { layout: "fullscreen" },
  args: { ...TopMenu.args, navPosition: "side" },
};
