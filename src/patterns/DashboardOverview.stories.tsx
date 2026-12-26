import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { Avatar } from "../components/avatar/Avatar";
import { AreaChart, PieChart } from "../components/charts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/card/Card";
import { Grid } from "../components/grid/Grid";
import { PageHeader } from "../components/page-header/PageHeader";
import { Progress } from "../components/progress/Progress";
import { SegmentedControl } from "../components/segmented-control/SegmentedControl";
import { Sparkline } from "../components/sparkline/Sparkline";
import { Stack } from "../components/stack/Stack";
import { StatCard } from "../components/stat-card/StatCard";
import { FormattedNumber, Time } from "../components/time/Time";

const meta = {
  title: "Patterns/Dashboard Overview",
  tags: ["autodocs"],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

const revenue = [
  { name: "Jan", shop: 31200, subscriptions: 18400 },
  { name: "Feb", shop: 28900, subscriptions: 20100 },
  { name: "Mar", shop: 36500, subscriptions: 23800 },
  { name: "Apr", shop: 34100, subscriptions: 27200 },
  { name: "May", shop: 42800, subscriptions: 31500 },
  { name: "Jun", shop: 45300, subscriptions: 38950 },
];
const channels = [
  { name: "Search", value: 540 },
  { name: "Newsletter", value: 380 },
  { name: "Social", value: 284 },
];
const goals = [
  { label: "Monthly revenue", current: 84250, target: 100000 },
  { label: "New customers", current: 384, target: 500 },
  { label: "Bugs fixed", current: 38, target: 40 },
];
const minutes = 60 * 1000;
const activity = [
  { name: "Alice Berg", action: "published version 2.4.1", at: 5 * minutes },
  { name: "Bo Dahl", action: "changed the price of three products", at: 42 * minutes },
  { name: "Carin Ek", action: "answered six customers", at: 130 * minutes },
  { name: "David Falk", action: "set the goals for July", at: 26 * 60 * minutes },
];

export const Default: Story = {
  render: function Render() {
    const [period, setPeriod] = useState("month");
    return (
      <Stack gap="lg" className="mx-auto max-w-5xl">
        <PageHeader
          title="Overview"
          description="How the shop is doing."
          actions={
            <SegmentedControl
              size="sm"
              aria-label="Period"
              value={period}
              onChange={setPeriod}
              options={[
                { value: "week", label: "Week" },
                { value: "month", label: "Month" },
                { value: "year", label: "Year" },
              ]}
            />
          }
        />

        <Grid cols={{ base: 1, sm: 2, lg: 4 }} gap="md">
          <StatCard
            label="Revenue"
            value={<FormattedNumber value={84250} currency="USD" />}
            change={12.5}
            note="since May"
            aside={<Sparkline data={[50, 49, 60, 61, 74, 84]} className="hidden w-14 xl:block" />}
          />
          <StatCard label="Customers" value="3,847" change={8.2} note="since May" />
          <StatCard label="Orders" value="1,204" change={-3.1} note="since May" />
          <StatCard
            label="Answer time"
            value="18 min"
            change={-14}
            goodDirection="down"
            note="since May"
          />
        </Grid>

        <Grid cols={{ base: 1, lg: 3 }} gap="md">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle as="h2">Revenue</CardTitle>
              <CardDescription>Subscriptions grow every month.</CardDescription>
            </CardHeader>
            <CardContent>
              <AreaChart
                bare
                stacked
                label="Revenue per month"
                data={revenue}
                series={[
                  { key: "shop", label: "Shop" },
                  { key: "subscriptions", label: "Subscriptions" },
                ]}
                height={260}
              />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle as="h2">Where orders come from</CardTitle>
            </CardHeader>
            <CardContent>
              <PieChart bare donut label="Orders per channel" data={channels} height={260}>
                <FormattedNumber value={1204} className="text-2xl font-semibold" />
                <span className="text-muted-foreground text-xs">orders</span>
              </PieChart>
            </CardContent>
          </Card>
        </Grid>

        <Grid cols={{ base: 1, lg: 2 }} gap="md">
          <Card>
            <CardHeader>
              <CardTitle as="h2">Goals this month</CardTitle>
            </CardHeader>
            <CardContent>
              <Stack gap="md">
                {goals.map(({ label, current, target }) => (
                  <Stack key={label} gap="xs">
                    <Stack direction="row" justify="between" className="text-sm">
                      <span className="font-medium">{label}</span>
                      <span className="text-muted-foreground">
                        <FormattedNumber value={current} /> of <FormattedNumber value={target} />
                      </span>
                    </Stack>
                    <Progress
                      aria-label={label}
                      value={Math.round((current / target) * 100)}
                      variant={current / target > 0.9 ? "success" : "default"}
                      size="sm"
                    />
                  </Stack>
                ))}
              </Stack>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle as="h2">Latest</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="divide-border divide-y">
                {activity.map(({ name, action, at }) => (
                  <li key={name} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                    <Avatar alt={name} size="sm" />
                    <p className="min-w-0 flex-1 text-sm">
                      <span className="font-medium">{name}</span> {action}
                    </p>
                    <Time
                      value={Date.now() - at}
                      format="relative"
                      className="text-muted-foreground shrink-0 text-xs"
                    />
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </Grid>
      </Stack>
    );
  },
};
