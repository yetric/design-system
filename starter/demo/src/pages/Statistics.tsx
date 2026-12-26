import { useState } from "react";
import {
  DateRangePicker,
  Grid,
  PageHeader,
  SectionHeader,
  SegmentedControl,
  Sparkline,
  Stack,
  StatCard,
  type DateRange,
} from "@yetric/ui";
// Charts load a large library, so only pages that show them should import this.
import { AreaChart, BarChart, PieChart } from "@yetric/ui/charts";
import { formatKronor } from "../orders";
import { addDays, CATEGORIES, daysBetween, sales, toKey, type Sale } from "../sales";
import { useTitle } from "../useTitle";

const WEEKDAYS = ["sön", "mån", "tis", "ons", "tor", "fre", "lör"];

const sum = (list: Sale[], key: "orders" | "total") =>
  list.reduce((total, sale) => total + sale[key], 0);

const between = (from: Date, to: Date) =>
  sales.filter((sale) => sale.date >= toKey(from) && sale.date <= toKey(to));

/** Adds up sales with the same name, in the order the names first appear. */
function groupBy(list: Sale[], getName: (sale: Sale) => string) {
  const totals = new Map<string, number>();
  for (const sale of list) {
    const name = getName(sale);
    totals.set(name, (totals.get(name) ?? 0) + sale.total);
  }
  return [...totals].map(([name, Kronor]) => ({ name, Kronor }));
}

export default function Statistics() {
  useTitle("Statistik");
  const [today] = useState(() => new Date());
  const [range, setRange] = useState<DateRange>({ from: addDays(today, -29), to: today });

  const from = range.from ?? today;
  const to = range.to ?? from;
  const days = daysBetween(from, to) + 1;
  const current = between(from, to);
  const previous = between(addDays(from, -days), addDays(from, -1));
  // Without a whole period to compare with, a change would be misleading.
  const canCompare = toKey(addDays(from, -days)) >= sales[0].date;

  const orders = sum(current, "orders");
  const total = sum(current, "total");
  const average = orders > 0 ? total / orders : 0;
  const ordersBefore = sum(previous, "orders");
  const totalBefore = sum(previous, "total");
  const averageBefore = ordersBefore > 0 ? totalBefore / ordersBefore : 0;

  const nameOf = ({ date }: Sale) =>
    days > 92 ? date.slice(0, 7) : `${Number(date.slice(8))}/${Number(date.slice(5, 7))}`;
  const trend = groupBy(current, nameOf);
  // One number per category for each day, so the chart shows what the total is made of.
  const byCategory = CATEGORIES.map((category) =>
    groupBy(
      current.filter((sale) => sale.category === category),
      nameOf
    )
  );
  const stacked = trend.map(({ name }, index) => ({
    name,
    ...Object.fromEntries(CATEGORIES.map((key, i) => [key, byCategory[i][index]?.Kronor ?? 0])),
  }));
  const weekdays = groupBy(current, ({ date }) => WEEKDAYS[new Date(`${date}T12:00`).getDay()]);
  // Monday first.
  const order = [...WEEKDAYS.slice(1), WEEKDAYS[0]];
  weekdays.sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));

  const preset = toKey(to) === toKey(today) ? String(days) : "";
  const note = canCompare ? `Mot ${days} dagar innan` : "Hela perioden";
  const change = (now: number, before: number) =>
    canCompare && before > 0 ? Math.round((now / before - 1) * 100) : undefined;

  return (
    <Stack gap="lg">
      <PageHeader title="Statistik" />
      <Stack direction="row" gap="sm" align="end" wrap="wrap">
        <SegmentedControl
          aria-label="Period"
          value={preset}
          onChange={(value) => setRange({ from: addDays(today, 1 - Number(value)), to: today })}
          options={[
            { value: "7", label: "7 dagar" },
            { value: "30", label: "30 dagar" },
            { value: "90", label: "90 dagar" },
          ]}
        />
        <DateRangePicker
          label="Egen period"
          value={range}
          onChange={(value) => value?.from && setRange(value)}
          minDate={addDays(today, -364)}
          maxDate={today}
        />
      </Stack>
      <Grid cols={{ base: 1, sm: 3 }} gap="sm">
        <StatCard
          label="Försäljning"
          value={formatKronor(total)}
          note={note}
          change={change(total, totalBefore)}
          aside={<Sparkline data={trend.map((day) => day.Kronor)} />}
        />
        <StatCard
          label="Ordrar"
          value={orders.toLocaleString("sv-SE")}
          note={note}
          change={change(orders, ordersBefore)}
        />
        <StatCard
          label="Snittorder"
          value={formatKronor(average)}
          note={note}
          change={change(average, averageBefore)}
        />
      </Grid>
      <Stack gap="sm">
        <SectionHeader title={days > 92 ? "Försäljning per månad" : "Försäljning per dag"} />
        <AreaChart
          label="Försäljning över tid"
          data={stacked}
          series={CATEGORIES.map((key) => ({ key }))}
          stacked
          formatValue={formatKronor}
        />
      </Stack>
      <Grid cols={{ base: 1, lg: 2 }} gap="md">
        <Stack gap="sm">
          <SectionHeader title="Försäljning per veckodag" />
          <BarChart
            label="Försäljning per veckodag"
            data={weekdays}
            dataKey="Kronor"
            formatValue={formatKronor}
          />
        </Stack>
        <Stack gap="sm">
          <SectionHeader title="Försäljning per kategori" />
          <PieChart
            label="Försäljning per kategori"
            data={CATEGORIES.map((name) => ({
              name,
              value: sum(
                current.filter((sale) => sale.category === name),
                "total"
              ),
            }))}
            formatValue={formatKronor}
            donut
          />
        </Stack>
      </Grid>
    </Stack>
  );
}
