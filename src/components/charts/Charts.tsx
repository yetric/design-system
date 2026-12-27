"use client";

import * as React from "react";
import {
  Area,
  AreaChart as RechartsAreaChart,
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
import { useMessages } from "../../lib/messages";
import { seriesColors } from "../../lib/series";
import {
  ChartFrame,
  resolveSeries,
  TooltipBox,
  useFormat,
  type BaseChartProps,
  type PieChartProps,
  type StackableChartProps,
} from "./frame";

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
    <TooltipBox
      title={label}
      lines={payload.map((item) => ({
        label: String(item.name),
        value: format(item.value),
        color: colors?.[String(item.name)] ?? item.color ?? "currentColor",
      }))}
    />
  );
}

const tick = { fill: "hsl(var(--muted-foreground))", fontSize: 12 };

/** Everything the charts with axes have in common. */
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
