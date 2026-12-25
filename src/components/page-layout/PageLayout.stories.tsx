import type { Meta, StoryObj } from "@storybook/react-vite";
import * as React from "react";
import { Archive, House } from "lucide-react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { AppShell } from "../app-shell/AppShell";
import { Button } from "../button/Button";
import { Checkbox } from "../checkbox/Checkbox";
import { PageHeader } from "../page-header/PageHeader";
import { Stack } from "../stack/Stack";
import { PageLayout, SidebarTrigger } from "./PageLayout";

const meta = {
  title: "Components/PageLayout",
  component: PageLayout,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof PageLayout>;
export default meta;
type Story = StoryObj<typeof meta>;

const orders = ["Order 1", "Order 2", "Order 3"];

function Example() {
  const [selected, setSelected] = React.useState<string>();
  return (
    <AppShell
      brand="Example"
      size="full"
      mobileNav="tabs"
      nav={[
        { label: "Orders", href: "#orders", icon: <House />, active: true, badge: 3 },
        { label: "Archive", href: "#archive", icon: <Archive /> },
      ]}
      footer="Footer"
    >
      <PageLayout
        sidebarLabel="Filters"
        sidebar={<Checkbox label="Only open orders" />}
        aside={selected && `Everything about ${selected}`}
        asideLabel={selected}
        onAsideClose={() => setSelected(undefined)}
      >
        <Stack gap="md" align="start">
          <PageHeader title="Orders" />
          <SidebarTrigger />
          {orders.map((order) => (
            <Button key={order} variant="outline" onClick={() => setSelected(order)}>
              {order}
            </Button>
          ))}
        </Stack>
      </PageLayout>
    </AppShell>
  );
}

export const WithDetails: Story = {
  args: { children: null },
  render: () => <Example />,
  // Works at any width: the details are a column on wide screens and a dialog on others.
  play: async ({ canvas, canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const row = canvas.getByRole("button", { name: "Order 2" });
    await userEvent.click(row);
    await expect(await body.findByText("Everything about Order 2")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByText("Everything about Order 2")).toBeNull());
    await waitFor(() => expect(row).toHaveFocus());
  },
};
