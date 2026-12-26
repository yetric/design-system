import type { Meta, StoryObj } from "@storybook/react-vite";
import { BarChart2, LayoutDashboard, Plus, Settings, ShoppingCart } from "lucide-react";

import { AppShell } from "../components/app-shell/AppShell";
import { Avatar } from "../components/avatar/Avatar";
import { Badge } from "../components/badge/Badge";
import { Button } from "../components/button/Button";
import { Grid } from "../components/grid/Grid";
import { LinkCard } from "../components/link-card/LinkCard";
import { PageHeader, SectionHeader } from "../components/page-header/PageHeader";
import { Stack } from "../components/stack/Stack";
import { StatCard } from "../components/stat-card/StatCard";
import { Table, type ColumnDef } from "../components/table/Table";
import { FormattedNumber } from "../components/time/Time";

const meta = {
  title: "Patterns/Navigation/App Shell",
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const nav = [
  { label: "Overview", href: "#overview", icon: <LayoutDashboard />, active: true },
  { label: "Orders", href: "#orders", icon: <ShoppingCart />, badge: 8 },
  { label: "Reports", href: "#reports", icon: <BarChart2 /> },
  { label: "Settings", href: "#settings", icon: <Settings /> },
];

const deals = [
  { account: "Enterprise renewal", stage: "Legal review", amount: 48000 },
  { account: "Northwind expansion", stage: "Proposal sent", amount: 22400 },
  { account: "Retail pilot", stage: "Awaiting kickoff", amount: 9600 },
  { account: "Partner training", stage: "Scheduled", amount: 6300 },
];
const columns: ColumnDef<(typeof deals)[number]>[] = [
  { accessorKey: "account", header: "Account" },
  {
    accessorKey: "stage",
    header: "Stage",
    cell: ({ row }) => (
      <Badge variant="info" appearance="soft">
        {row.original.stage}
      </Badge>
    ),
  },
  {
    accessorKey: "amount",
    header: "Amount",
    meta: { align: "end" },
    cell: ({ row }) => <FormattedNumber value={row.original.amount} currency="USD" />,
  },
];

const page = (
  <Stack gap="lg">
    <PageHeader
      title="Overview"
      description="Teams, orders and numbers in one place."
      actions={<Button leftIcon={<Plus className="size-4" />}>New order</Button>}
    />
    <Grid cols={{ base: 1, sm: 2, lg: 3 }} gap="md">
      <StatCard label="Revenue" value="$124,000" change={14} note="since last month" />
      <StatCard label="Orders" value="1,248" change={3.2} note="82 not sent yet" />
      <StatCard label="Open questions" value="27" change={-9} goodDirection="down" />
    </Grid>
    <Stack gap="sm">
      <SectionHeader title="Deals" />
      <Table
        aria-label="Deals"
        data={deals}
        columns={columns}
        columnMenu={false}
        narrow="cards"
        getRowId={(deal) => deal.account}
      />
    </Stack>
    <Grid cols={{ base: 1, sm: 2 }} gap="md">
      <LinkCard href="#handbook" title="Handbook" description="How we work together." />
      <LinkCard href="#reports" title="Reports" description="Every number, month by month." />
    </Grid>
  </Stack>
);

const shared = {
  brand: "Yetric",
  nav,
  actions: <Avatar alt="Jordan Lee" size="sm" />,
  children: page,
};

export const SideMenu: Story = { render: () => <AppShell {...shared} navPosition="side" /> };

export const TopMenu: Story = { render: () => <AppShell {...shared} footer="© Yetric" /> };

/** On a phone, the pages are along the bottom. */
export const TabsOnPhones: Story = {
  render: () => <AppShell {...shared} navPosition="side" mobileNav="tabs" />,
};
