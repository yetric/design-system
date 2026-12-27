"use client";

import * as React from "react";
import {
  Area,
  AreaChart as RechartsAreaChart,
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart as RechartsLineChart,
  Pie,
  PieChart as RechartsPieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useReducedMotion } from "../../hooks";
import { cn } from "../../lib/cn";
import { useLocale, useMessages } from "../../lib/messages";
import { seriesColors, Swatch } from "../../lib/series";

interface ChartData {
  [key: string]: string | number;
}

export interface ChartSeries {
  /** The field in `data`. */
  key: string;
  /** Shown in the legend and the tooltip. Defaults to the key. */
  label?: string;
  /** Any CSS color. Set it when the number of series can change, so that each keeps its color. */
  color?: string;
}

interface SharedProps {
  height?: number;
  showTooltip?: boolean;
  /** Defaults to true when there is more than one color to explain. */
  showLegend?: boolean;
  className?: string;
  /** What the chart shows, for screen readers. They also get the numbers as a table. */
  label?: string;
  /** How numbers are written, such as `(value) => `${value} kr``. Defaults to the app's language. */
  formatValue?: (value: number) => string;
  /** Leaves out the frame, for a chart that is already inside a Card. */
  bare?: boolean;
}

export interface BaseChartProps extends SharedProps {
  data: ChartData[];
  /** The field to draw. For several, use `series`. */
  dataKey?: string;
  /** Several fields in one chart. At most six, since more colors are hard to tell apart. */
  series?: ChartSeries[];
  xKey?: string;
  color?: string;
  showGrid?: boolean;
}

export interface StackableChartProps extends BaseChartProps {
  /** Puts the series on top of each other, to show what a total is made of. */
  stacked?: boolean;
}

export interface PieChartProps extends SharedProps {
  data: { name: string; value: number }[];
  colors?: string[];
  /** A ring instead of a full circle. */
  donut?: boolean;
  /** Placed in the hole of a donut, such as the total. */
  children?: React.ReactNode;
}

interface ResolvedSeries {
  key: string;
  label: string;
  color: string;
}

function resolveSeries({ dataKey, series, color }: BaseChartProps): ResolvedSeries[] {
  if (!series) {
    const key = dataKey ?? "value";
    return [{ key, label: key, color: color ?? "hsl(var(--primary))" }];
  }
  return series.map((item, index) => ({
    key: item.key,
    label: item.label ?? item.key,
    color:
      item.color ??
      (series.length === 1 ? "hsl(var(--primary))" : seriesColors[index % seriesColors.length]),
  }));
}

/** Numbers the way they are written in the language of the app, such as 12 900. */
function useFormat(formatValue?: (value: number) => string) {
  const locale = useLocale();
  return (value: unknown) =>
    typeof value === "number"
      ? (formatValue?.(value) ?? value.toLocaleString(locale))
      : typeof value === "string"
        ? value
        : "";
}

interface TooltipItem {
  name?: unknown;
  value?: unknown;
  color?: string;
  payload?: { fill?: string };
}

function ChartTooltip({
  active,
  label,
  payload,
  format,
  colors,
}: {
  active?: boolean;
  label?: React.ReactNode;
  payload?: readonly TooltipItem[];
  format: (value: unknown) => string;
  colors?: Record<string, string>;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="border-border bg-popover text-popover-foreground rounded-lg border px-3 py-2 text-xs shadow-md">
      {label !== undefined && label !== "" && <p className="mb-1 font-medium">{label}</p>}
      {payload.map((item) => (
        <p key={String(item.name)} className="flex items-center gap-2 py-0.5">
          <Swatch color={colors?.[String(item.name)] ?? item.color ?? "currentColor"} />
          <span className="text-muted-foreground">{String(item.name)}</span>
          <span className="ml-auto pl-3 font-medium tabular-nums">{format(item.value)}</span>
        </p>
      ))}
    </div>
  );
}

function ChartFrame({
  children,
  className,
  height = 300,
  label,
  testId,
  bare,
  legend,
  columns,
  rows,
}: {
  children: React.ReactNode;
  className?: string;
  height?: number;
  label?: string;
  testId: string;
  bare?: boolean;
  legend?: { label: string; color: string }[];
  columns: string[];
  rows: string[][];
}) {
  const messages = useMessages();
  const [asTable, setAsTable] = React.useState(false);
  return (
    <div
      data-testid={testId}
      role="figure"
      aria-label={label ?? messages.chart}
      className={cn(
        "text-card-foreground relative flex w-full flex-col gap-3",
        !bare && "border-border bg-card rounded-card border p-4",
        className
      )}
      style={{ height }}
    >
      {/* The tooltip needs a mouse or a finger. This is the way to the numbers with a keyboard. */}
      <button
        type="button"
        onClick={() => setAsTable(!asTable)}
        className={cn(
          "bg-card border-border focus-ring rounded-control z-10 border px-2 py-1 text-xs font-medium",
          asTable
            ? "self-end"
            : "sr-only focus:not-sr-only focus:absolute focus:top-2 focus:right-2 focus:px-2 focus:py-1"
        )}
      >
        {asTable ? messages.showChart : messages.showNumbers}
      </button>
      {legend && !asTable && (
        <ul aria-hidden="true" className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {legend.map((item) => (
            <li key={item.label} className="flex items-center gap-1.5">
              <Swatch color={item.color} />
              {item.label}
            </li>
          ))}
        </ul>
      )}
      {!asTable && (
        <div aria-hidden="true" className="relative min-h-0 flex-1">
          {children}
        </div>
      )}
      {/* The same numbers for those who cannot see the chart. */}
      <div
        className={
          asTable
            ? "focus-ring-inset min-h-0 flex-1 overflow-auto text-sm tabular-nums [&_td]:text-right [&_th]:pr-4 [&_th]:text-left [&_th]:font-medium [&_thead_th:not(:first-child)]:pr-0 [&_thead_th:not(:first-child)]:text-right"
            : "sr-only"
        }
        // It can be too tall for the frame, and then has to be scrolled with the keyboard.
        {...(asTable && { tabIndex: 0, role: "group", "aria-label": label ?? messages.chart })}
      >
        <table className={asTable ? "w-full" : undefined}>
          <thead>
            <tr>
              {columns.map((column, index) => (
                <th key={column + index} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([head, ...cells], index) => (
              <tr key={head + index}>
                <th scope="row">{head}</th>
                {cells.map((cell, cellIndex) => (
                  <td key={cellIndex}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const tick = { fill: "hsl(var(--muted-foreground))", fontSize: 12 };

/** Everything the three charts with axes have in common. */
function useAxisChart(props: StackableChartProps, testId: string) {
  const { data, xKey = "name", showGrid = true, showTooltip = true, stacked } = props;
  const messages = useMessages();
  const format = useFormat(props.formatValue);
  const animate = !useReducedMotion();
  const series = resolveSeries(props);

  // Room for the longest number. Recharts can measure this itself, but cuts off the first digit
  // when the font of the app loads later.
  const totals = data.flatMap((row) => {
    const values = series.map((item) => Number(row[item.key]) || 0);
    return stacked ? [values.reduce((sum, value) => sum + value, 0)] : values;
  });
  // Recharts puts four steps on the axis, and gives steps below 1 two digits or more.
  const step = (Math.max(0, ...totals) - Math.min(0, ...totals)) / 4;
  const decimals = step > 0 && step < 1 ? Math.min(6, 1 - Math.floor(Math.log10(step))) : 0;
  const longest = Math.max(
    1,
    ...totals.map((value) => {
      const whole = Math.round(value * 1.2);
      // 0.99 rather than 1: as many decimals as the axis can show.
      return format(
        decimals
          ? Number(
              (Math.trunc(whole) + (value < 0 ? -1 : 1) * (1 - 10 ** -decimals)).toFixed(decimals)
            )
          : whole
      ).length;
    })
  );

  const frame = {
    testId,
    label: props.label,
    className: props.className,
    height: props.height,
    bare: props.bare,
    legend: (props.showLegend ?? series.length > 1) ? series : undefined,
    columns: [messages.category, ...series.map((item) => item.label)],
    rows: data.map((row) => [String(row[xKey]), ...series.map((item) => format(row[item.key]))]),
  };
  const axes = (cursor: object) => (
    <>
      {showGrid && <CartesianGrid vertical={false} stroke="hsl(var(--border))" />}
      <XAxis dataKey={xKey} tick={tick} axisLine={false} tickLine={false} tickMargin={8} />
      <YAxis
        width={longest * 7 + 12}
        tickFormatter={format}
        tick={tick}
        axisLine={false}
        tickLine={false}
      />
      {showTooltip && (
        <Tooltip
          cursor={cursor}
          isAnimationActive={false}
          content={(tooltip) => (
            <ChartTooltip
              active={tooltip.active}
              label={tooltip.label}
              payload={tooltip.payload as unknown as TooltipItem[]}
              format={format}
            />
          )}
        />
      )}
    </>
  );
  const chart = {
    data,
    margin: { top: 8, right: 8, bottom: 0, left: 0 },
    accessibilityLayer: false, // The table is what screen readers get.
  };
  return { series, animate, frame, axes, chart };
}

const lineCursor = { stroke: "hsl(var(--input))" };
const activeDot = { r: 5, stroke: "hsl(var(--card))", strokeWidth: 2 };

export function LineChart(props: BaseChartProps) {
  const { series, animate, frame, axes, chart } = useAxisChart(props, "line-chart");
  return (
    <ChartFrame {...frame}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsLineChart {...chart}>
          {axes(lineCursor)}
          {series.map((item) => (
            <Line
              key={item.key}
              type="monotone"
              dataKey={item.key}
              name={item.label}
              stroke={item.color}
              strokeWidth={2}
              strokeLinecap="round"
              // One point is no line, so it needs a dot to be seen.
              dot={chart.data.length === 1}
              activeDot={activeDot}
              isAnimationActive={animate}
              animationDuration={500}
            />
          ))}
        </RechartsLineChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

export function BarChart(props: StackableChartProps) {
  const { series, animate, frame, axes, chart } = useAxisChart(props, "bar-chart");
  const { stacked } = props;
  return (
    <ChartFrame {...frame}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart {...chart} barGap={2}>
          {axes({ fill: "hsl(var(--foreground) / 0.05)" })}
          {series.map((item, index) => (
            <Bar
              key={item.key}
              dataKey={item.key}
              name={item.label}
              fill={item.color}
              stackId={stacked ? "all" : undefined}
              maxBarSize={36}
              radius={!stacked || index === series.length - 1 ? [4, 4, 0, 0] : 0}
              stroke={stacked ? "hsl(var(--card))" : undefined}
              strokeWidth={stacked ? 1 : 0}
              isAnimationActive={animate}
              animationDuration={400}
            />
          ))}
        </RechartsBarChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

export function AreaChart(props: StackableChartProps) {
  const { series, animate, frame, axes, chart } = useAxisChart(props, "area-chart");
  const { stacked } = props;
  const id = React.useId();
  return (
    <ChartFrame {...frame}>
      <ResponsiveContainer width="100%" height="100%">
        <RechartsAreaChart {...chart}>
          <defs>
            {series.map((item, index) => (
              <linearGradient key={item.key} id={`${id}-${index}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={item.color} stopOpacity={stacked ? 0.5 : 0.25} />
                <stop offset="100%" stopColor={item.color} stopOpacity={stacked ? 0.35 : 0.02} />
              </linearGradient>
            ))}
          </defs>
          {axes(lineCursor)}
          {series.map((item, index) => (
            <Area
              key={item.key}
              type="monotone"
              dataKey={item.key}
              name={item.label}
              stroke={item.color}
              fill={`url(#${id}-${index})`}
              fillOpacity={1}
              strokeWidth={2}
              stackId={stacked ? "all" : undefined}
              activeDot={activeDot}
              isAnimationActive={animate}
              animationDuration={500}
            />
          ))}
        </RechartsAreaChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}

export function PieChart({
  data,
  height,
  colors = seriesColors,
  showTooltip = true,
  showLegend = true,
  donut = false,
  children,
  className,
  label,
  formatValue,
  bare,
}: PieChartProps) {
  const messages = useMessages();
  const format = useFormat(formatValue);
  const animate = !useReducedMotion();
  const colorOf = (index: number) => colors[index % colors.length];
  return (
    <ChartFrame
      testId="pie-chart"
      label={label}
      className={className}
      height={height}
      bare={bare}
      legend={
        showLegend
          ? data.map((entry, index) => ({ label: entry.name, color: colorOf(index) }))
          : undefined
      }
      columns={[messages.category, messages.value]}
      rows={data.map((entry) => [entry.name, format(entry.value)])}
    >
      <ResponsiveContainer width="100%" height="100%">
        <RechartsPieChart accessibilityLayer={false}>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={donut ? "68%" : 0}
            outerRadius="95%"
            startAngle={90}
            endAngle={-270}
            stroke="hsl(var(--card))"
            strokeWidth={2}
            rootTabIndex={-1}
            isAnimationActive={animate}
            animationDuration={500}
          >
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={colorOf(index)} />
            ))}
          </Pie>
          {showTooltip && (
            <Tooltip
              isAnimationActive={false}
              content={(tooltip) => (
                <ChartTooltip
                  active={tooltip.active}
                  payload={tooltip.payload as unknown as TooltipItem[]}
                  format={format}
                  colors={Object.fromEntries(
                    data.map((entry, index) => [entry.name, colorOf(index)])
                  )}
                />
              )}
            />
          )}
        </RechartsPieChart>
      </ResponsiveContainer>
      {donut && children && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          {children}
        </div>
      )}
    </ChartFrame>
  );
}
