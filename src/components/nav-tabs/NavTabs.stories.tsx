import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { NavTab, NavTabs } from "./NavTabs";

const meta = {
  title: "Components/NavTabs",
  component: NavTabs,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: {
    "aria-label": "Order",
    children: (
      <>
        <NavTab href="#details" active>
          Details
        </NavTab>
        <NavTab href="#history">History</NavTab>
        <NavTab href="#invoices">Invoices</NavTab>
      </>
    ),
  },
} satisfies Meta<typeof NavTabs>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Boxed: Story = { args: { variant: "default" } };
export const Pills: Story = { args: { variant: "pills" } };

const pages = ["Table", "Season", "Fixtures", "Leaders", "Players", "Teams", "Playoffs", "Guide"];
/** With little room the row scrolls, and the open page is brought into view. */
export const LittleRoom: Story = {
  args: {
    "aria-label": "League",
    style: { width: 300 },
    children: pages.map((page) => (
      <NavTab key={page} href={`#${page}`} active={page === "Playoffs"}>
        {page}
      </NavTab>
    )),
  },
  play: async ({ canvas }) => {
    const row = canvas.getByRole("list").getBoundingClientRect();
    const tab = canvas.getByRole("link", { current: "page" }).getBoundingClientRect();
    await expect(tab.left).toBeGreaterThanOrEqual(row.left);
    await expect(tab.right).toBeLessThanOrEqual(row.right);
  },
};
