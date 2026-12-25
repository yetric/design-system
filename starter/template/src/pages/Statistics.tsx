import { Grid, PageHeader, SectionHeader, Stack } from "@yetric/ui";
// Charts load a large library, so only pages that show them should import this.
import { BarChart, PieChart } from "@yetric/ui/charts";
import { STATUSES, useOrders } from "../orders";
import { useTitle } from "../useTitle";

export default function Statistics() {
  useTitle("Statistik");
  const orders = useOrders();
  const days = [...new Set(orders.map((order) => order.date))].sort().map((date) => ({
    name: date.slice(5),
    Kronor: orders
      .filter((order) => order.date === date)
      .reduce((sum, order) => sum + order.total, 0),
  }));
  const statuses = STATUSES.map((name) => ({
    name,
    value: orders.filter((order) => order.status === name).length,
  }));

  return (
    <Stack gap="lg">
      <PageHeader title="Statistik" />
      <Grid cols={{ base: 1, lg: 2 }} gap="md">
        <Stack gap="sm">
          <SectionHeader title="Försäljning per dag" />
          <BarChart label="Försäljning per dag" data={days} dataKey="Kronor" />
        </Stack>
        <Stack gap="sm">
          <SectionHeader title="Ordrar per status" />
          <PieChart
            label="Ordrar per status"
            data={statuses}
            colors={["hsl(var(--info))", "hsl(var(--warning))", "hsl(var(--success))"]}
            showLegend
          />
        </Stack>
      </Grid>
    </Stack>
  );
}
